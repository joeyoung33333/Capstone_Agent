"""The plan file: its fields, and the rules every plan follows.

A plan is one JSON file per map. This module reads and checks plans, works out each topic's status (never stored),
and changes plans. No AI and no web calls.
"""

import json
import re
import uuid
from collections import Counter, defaultdict
from collections.abc import Iterable
from datetime import datetime, timedelta, timezone
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, TypeAdapter, ValidationError, model_validator

from config import LIMITS, SETTINGS, SOURCES

ID_DIGITS = "[0-9]{1,6}"   # plain digits only, and few of them


def real_time(value: str) -> str:
    """Refuse a time that has the right shape but isn't a real date, such as month 13."""
    try:
        datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        raise ValueError(f"{value!r} isn't a real date and time") from None
    return value


# ISO 8601 in UTC: to the second or the millisecond (as browsers write it) or the microsecond (as Python does)
Time = Annotated[str, Field(pattern=r"^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]{3}|\.[0-9]{6})?(Z|\+00:00)$"),
                 AfterValidator(real_time)]
Score = Annotated[int | float, Field(ge=0, le=1)]   # a whole 0 or 1 stays whole when the file is written back


LINK = r"^https?://\S+$"   # every resource's link: http or https, no spaces


class Strict(BaseModel):
    """Every part of a plan has all its fields, no others, and values of exactly the right type (no "yes" for
    true, no "26" for 26, no NaN), so a file that isn't a Mapper plan fails early and nothing is silently changed.
    """

    model_config = ConfigDict(extra="forbid", strict=True, allow_inf_nan=False)


class Source(Strict):
    """A place research looks: a go-to site's domain, youtube.com, or "web" for the open web."""

    source_id: str = Field(pattern=r"^(web|[a-z0-9-]+(\.[a-z0-9-]+)+)$")
    name: str = Field(min_length=1, pattern=r"\S")
    hidden: bool
    status: Literal["pending", "ok", "nothing_found", "not_needed", "skipped", "failed", "off"]   # pending: not searched yet
    detail: str
    updated_at: Time


class Resource(Strict):
    """A video, article, course or paper kept for a topic; its url and name come from a search result."""

    resource_id: str = Field(pattern=rf"^n{ID_DIGITS}-r{ID_DIGITS}$")
    type: Literal["video", "article", "course", "paper"]
    source_id: str
    name: str = Field(min_length=1, pattern=r"\S")
    url: str = Field(pattern=LINK)
    description: str
    hidden: bool
    done: bool
    updated_at: Time


class Question(Strict):
    """A multiple-choice quiz question; resource_id is the resource it draws on, if any."""

    question_id: str = Field(pattern=rf"^n{ID_DIGITS}-q{ID_DIGITS}$")
    question: str = Field(min_length=1, pattern=r"\S")
    options: list[str] = Field(min_length=2)
    answer_index: int
    explanation: str
    resource_id: str | None

    @model_validator(mode="after")
    def answer_is_an_option(self):
        if not 0 <= self.answer_index < len(self.options):
            raise ValueError(f"answer_index {self.answer_index} is not one of the {len(self.options)} options")
        return self


class Topic(Strict):
    """One topic (a node of the map): its direct prerequisites, research and progress."""

    node_id: str = Field(pattern=rf"^n{ID_DIGITS}$")
    name: str = Field(min_length=1, pattern=r"\S")
    description: str
    parent_ids: list[str]
    known: bool
    resources: list[Resource] | None   # None: not researched yet; []: searched, nothing kept
    questions: list[Question]
    best_score: Score | None           # None: the quiz was never taken
    notes: str


class Brief(Strict):
    """What the user asked for beyond the subject."""

    learner: str                # who the map is for: their goal and level, in a sentence the agents read
    include: list[str]
    exclude: list[str]
    pasted_topics: list[str]


class BuiltWith(Strict):
    """The model settings the map was made with."""

    model: str
    temperature: int | float
    seed: int | None


class Plan(Strict):
    """A whole map: the subject, where research looked, and the topics."""

    format_version: int
    graph_id: str = Field(pattern=r"^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$")   # uuid4
    name: str = Field(min_length=1, pattern=r"\S")
    scope: Literal["focused", "standard", "overview"]
    updated_at: Time
    next_number: int = Field(ge=1, le=999_999)   # every new id takes this number, so ids are never reused
    brief: Brief
    built_with: BuiltWith
    sources: list[Source]
    nodes: list[Topic] = Field(min_length=1, max_length=LIMITS["plan_max_topics"])

    @model_validator(mode="after")
    def known_version(self):
        if self.format_version != 1:
            raise ValueError(f"format_version should be 1, not {self.format_version}: "
                             "the file is from another version of Mapper")
        return self


class PlanError(ValueError):
    """A file that isn't a valid plan, with every problem found."""

    def __init__(self, problems: list[str]):
        super().__init__("; ".join(problems))
        self.problems = problems


def parse_plan(data: dict | str | bytes) -> Plan:
    """A plan from a JSON file, raw or already parsed, checked field by field and then as a whole.

    Raises PlanError listing every problem, so a bad upload can say exactly what is wrong.
    """
    if isinstance(data, (str, bytes)):
        try:
            data = json.loads(data, parse_constant=no_constant)
        except (ValueError, RecursionError):
            raise PlanError(["The file isn't valid JSON."]) from None
    if not isinstance(data, dict):
        raise PlanError(["The file isn't a Mapper plan: it should be one JSON object."])
    plan = parse_as(Plan, data)
    problems = check_plan(plan)
    if problems:
        raise PlanError(problems)
    return plan


def no_constant(name: str):
    """Refuse NaN and Infinity, which Python's JSON reader accepts but JSON itself doesn't."""
    raise ValueError(f"{name} isn't allowed in JSON")


ITEM = {"changes": "Change", "resources": "Resource", "questions": "Question"}   # what one entry of a list is called


def field_problems(e: ValidationError, what: str = "plan") -> list[str]:
    """One readable problem per field, even when Pydantic reports several for the same one. For a list of changes,
    resources or questions, entries are counted from 1 ("Change 2, known: ...").
    """
    problems, places = [], set()
    for err in e.errors():
        loc = err["loc"]
        if what in ITEM and loc and isinstance(loc[0], int):
            rest = loc[2:] if what == "changes" else loc[1:]   # drop a change's kind tag
            place = f"{ITEM[what]} {loc[0] + 1}" + (f", {where(rest)}" if rest else "")
        else:
            place = where(loc) if loc else what
        if place not in places:
            places.add(place)
            problems.append(f"{place}: {readable(err)}")
    return problems


def parse_as(kind, data, what: str = "plan"):
    """data checked as one of this module's models (or a TypeAdapter for a list of them); PlanError if it isn't."""
    try:
        return kind.validate_python(data) if isinstance(kind, TypeAdapter) else kind.model_validate(data)
    except ValidationError as e:
        raise PlanError(field_problems(e, what)) from None


def where(loc: tuple) -> str:
    """A field's place in the file, written as nodes[4].best_score, leaving out Pydantic's type names."""
    out = ""
    for part in loc:
        if isinstance(part, int):
            out += f"[{part}]"
        elif part in ("int", "float", "str") or "[" in part:
            continue
        else:
            out += f".{part}" if out else part
    return out or "plan"


def readable(err: dict) -> str:
    """Pydantic's message, without the regular expression or its "Value error" prefix."""
    if err["type"] == "string_pattern_mismatch" and err.get("ctx", {}).get("pattern") == r"\S":
        return "can't be blank"
    if err["type"] == "string_pattern_mismatch":
        shown = err["input"] if len(err["input"]) <= 40 else err["input"][:40] + "..."
        return f"{shown!r} isn't in the expected format"
    if err["type"] in ("int_type", "float_type") and len(err["loc"]) > 1 and err["loc"][-1] in ("int", "float"):
        return "should be a number"
    return err["msg"].removeprefix("Value error, ")


def id_number(any_id: str) -> int:
    """The number an id was given: 6 for n06, 20 for n06-r20, 23 for n06-q23."""
    return int(re.search(r"([0-9]+)$", any_id).group(1))


def check_plan(plan: Plan, must_have_results: Iterable[str] = ()) -> list[str]:
    """Every problem with a plan: each field again (it may have changed since it was read), then ids,
    prerequisites, loops and the links between parts. must_have_results names topics a build just researched;
    each must have kept at least one resource.
    """
    try:
        plan = parse_as(Plan, plan.model_dump(warnings=False))
    except PlanError as e:
        return e.problems
    problems = []
    topics = {t.node_id: t for t in plan.nodes}
    sources = Counter(s.source_id for s in plan.sources)
    for source_id, count in sources.items():
        if count > 1:
            problems.append(f"The source {source_id} is listed {count} times.")

    owners = defaultdict(list)   # each id number and the ids that use it
    for t in plan.nodes:
        owners[id_number(t.node_id)].append(t.node_id)
        for r in t.resources or []:
            owners[id_number(r.resource_id)].append(r.resource_id)
        for q in t.questions:
            owners[id_number(q.question_id)].append(q.question_id)
    for number, ids in sorted(owners.items()):
        if len(ids) > 1:
            problems.append(f"The number {number} is used more than once: {', '.join(ids)}.")
        if number >= plan.next_number:
            problems.append(f"{ids[0]}: its number should be below next_number ({plan.next_number}).")

    for t in plan.nodes:
        name = f"Topic {t.node_id}"
        if len(set(t.parent_ids)) < len(t.parent_ids):
            problems.append(f"{name} lists the same prerequisite twice.")
        for p in t.parent_ids:
            if p == t.node_id:
                problems.append(f"{name} lists itself as a prerequisite.")
            elif p not in topics:
                problems.append(f"{name} has the prerequisite {p}, which isn't in the plan.")
        resource_ids = set()
        for r in t.resources or []:
            resource_ids.add(r.resource_id)
            if not r.resource_id.startswith(t.node_id + "-"):
                problems.append(f"{r.resource_id} is listed under {t.node_id}; its id should start with {t.node_id}.")
            if r.source_id not in sources:
                problems.append(f"{r.resource_id} comes from {r.source_id}, which isn't one of the plan's sources.")
        for q in t.questions:
            if not q.question_id.startswith(t.node_id + "-"):
                problems.append(f"{q.question_id} is listed under {t.node_id}; its id should start with {t.node_id}.")
            if q.resource_id is not None and q.resource_id not in resource_ids:
                problems.append(f"{q.question_id} draws on {q.resource_id}, which isn't one of {t.node_id}'s resources.")

    loop = find_loop(plan)
    if loop:
        problems.append("Prerequisites go in a loop: " + " → ".join(loop) + ".")

    for node_id in must_have_results:
        if node_id not in topics:
            problems.append(f"Topic {node_id} was researched but isn't in the plan.")
        elif not topics[node_id].resources:
            problems.append(f"Topic {node_id} ({topics[node_id].name}) has no resources.")
    return problems


def find_loop(plan: Plan) -> list[str]:
    """The first loop of prerequisites found, as node ids ending where they started; [] if there is none.

    A topic listing itself is reported separately by check_plan, so it isn't counted as a loop here.
    """
    parents = {t.node_id: [p for p in t.parent_ids if p != t.node_id] for t in plan.nodes}
    done, path = set(), []

    def visit(node: str) -> list[str]:
        if node in path:
            return path[path.index(node):] + [node]
        if node in done or node not in parents:
            return []
        path.append(node)
        for p in parents[node]:
            loop = visit(p)
            if loop:
                return loop
        path.pop()
        done.add(node)
        return []

    for node in parents:
        loop = visit(node)
        if loop:
            return loop
    return []


def status(topic: Topic, hidden_sources: set[str]) -> str:
    """not_started, in_progress or completed. Completed: marked known, or every visible video checked and the quiz
    taken. In progress: any visible resource checked, or the quiz taken. An article starts a topic, never completes it.
    A resource is visible unless it is hidden or its source is (the ids in hidden_sources).
    """
    shown = [r for r in topic.resources or [] if not r.hidden and r.source_id not in hidden_sources]
    videos = [r for r in shown if r.type == "video"]
    quiz_taken = topic.best_score is not None
    if topic.known or (quiz_taken and all(v.done for v in videos)):
        return "completed"
    if quiz_taken or any(r.done for r in shown):
        return "in_progress"
    return "not_started"


# ---------------------------------------------------------------------------------------------------------------
# Changing plans. new_plan, apply_changes, write_research and refresh_videos return a new plan and leave the one they
# were given unchanged, so nothing changes until the caller keeps the result: Apply, or a build writing research.
# ---------------------------------------------------------------------------------------------------------------

def now() -> str:
    """The current time as plans store it: UTC, to the second, ending in Z."""
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def next_id(plan: Plan, kind: Literal["topic", "resource", "question"], node_id: str = "") -> str:
    """A new id from the plan's counter, which this advances: n09 for a topic, n06-r26 for a resource, n06-q27
    for a question (at least two digits, as in the example plan).
    """
    number = plan.next_number
    plan.next_number += 1
    if kind == "topic":
        return f"n{number:02d}"
    letter = {"resource": "r", "question": "q"}[kind]
    return f"{node_id}-{letter}{number:02d}"


def clean_name(value: str) -> str:
    """A name as Mapper keeps it: outer spaces trimmed and runs of spaces made one. A blank name is refused."""
    name = " ".join(value.split())
    if not name:
        raise ValueError("a name can't be blank")
    return name


def name_key(name: str) -> str:
    """A name in the form used to compare names: two names are the same if they differ only in case or spacing."""
    return " ".join(name.split()).casefold()


Name = Annotated[str, AfterValidator(clean_name)]


class SyllabusTopic(Strict):
    """One topic as the mapper proposes it; prerequisites are other topics' names, since ids come later."""

    name: Name
    description: str
    prerequisites: list[str]


class Syllabus(Strict):
    """The mapper's proposal for a new map: the subject, its scope and its topics in order (4 to 24 of them)."""

    name: Name
    scope: Literal["focused", "standard", "overview"]
    learner: str                # who the map is for: their goal and level, in a sentence the agents read
    topics: list[SyllabusTopic] = Field(min_length=SETTINGS["topics"].min, max_length=SETTINGS["topics"].max)
    known: list[str]            # names of topics the user already knows
    include: list[str]
    exclude: list[str]
    pasted_topics: list[str]
    hidden_sources: list[str]   # ids of sources the user doesn't want shown


def new_plan(syllabus: Syllabus | dict, built_with: dict) -> Plan:
    """A plan from the mapper's syllabus: ids in syllabus order, prerequisites turned from names into ids, known
    topics marked, every source listed and not yet searched. PlanError, in topic names, if it doesn't hold together.
    """
    syllabus = parse_as(Syllabus, syllabus, "syllabus")
    names = [t.name for t in syllabus.topics]
    ids = {name_key(name): f"n{i:02d}" for i, name in enumerate(names, start=1)}
    problems = []
    counts = Counter(map(name_key, names))
    twice = sorted({n for n in names if counts[name_key(n)] > 1})
    if twice:
        problems.append(f"More than one topic is called {', '.join(twice)}.")
    for t in syllabus.topics:
        for p in t.prerequisites:
            if name_key(p) not in ids:
                problems.append(f"{t.name} needs {p}, which isn't a topic in the syllabus.")
    for name in syllabus.known:
        if name_key(name) not in ids:
            problems.append(f"{name} is marked as known, but isn't a topic in the syllabus.")
    for s in syllabus.hidden_sources:
        if s not in SOURCES:
            problems.append(f"{s} isn't one of the sources.")
    if problems:
        raise PlanError(problems)

    stamp = now()
    known = {name_key(name) for name in syllabus.known}
    plan = Plan(
        format_version=1, graph_id=str(uuid.uuid4()), name=syllabus.name, scope=syllabus.scope, updated_at=stamp,
        next_number=len(names) + 1,
        brief=Brief(learner=syllabus.learner, include=syllabus.include, exclude=syllabus.exclude,
                    pasted_topics=syllabus.pasted_topics),
        built_with=built_with,
        sources=[Source(source_id=s, name=name, hidden=s in syllabus.hidden_sources, status="pending", detail="",
                        updated_at=stamp) for s, name in SOURCES.items()],
        nodes=[Topic(node_id=ids[name_key(t.name)], name=t.name, description=t.description,
                     parent_ids=list(dict.fromkeys(ids[name_key(p)] for p in t.prerequisites)),
                     known=name_key(t.name) in known, resources=None, questions=[], best_score=None, notes="")
               for t in syllabus.topics])
    problems = check_plan(plan)
    if problems:   # say it with the names the mapper used, not ids it never saw
        names_by_id = {t.node_id: t.name for t in plan.nodes}
        raise PlanError([re.sub(r"\bn[0-9]+\b", lambda m: names_by_id.get(m.group(0), m.group(0)), p) for p in problems])
    return plan


def find_topic(plan: Plan, node_id: str) -> Topic:
    """The topic with this id, or PlanError."""
    found = next((t for t in plan.nodes if t.node_id == node_id), None)
    if found is None:
        raise PlanError([f"There is no topic {node_id}."])
    return found


def free_name(plan: Plan, name: str, own_id: str = "") -> str:
    """The name, if no other topic already has it (ignoring case and spacing); PlanError if one does."""
    clash = [t.node_id for t in plan.nodes if name_key(t.name) == name_key(name) and t.node_id != own_id]
    if clash:
        raise PlanError([f"Topic {clash[0]} is already called {name}."])
    return name


def existing_ids(plan: Plan, node_ids: list[str]) -> list[str]:
    """The ids, each once, if every one is a topic in the plan; PlanError otherwise."""
    return list(dict.fromkeys(find_topic(plan, n).node_id for n in node_ids))


# The eight kinds of change the mapper can propose. Each one's apply() makes the change to a working copy in place,
# returns the topics it sends to research, and raises PlanError if it can't be made.

class AddTopic(Strict):
    """A new topic, researched after Apply. child_ids are topics that should now need it; if a child also needed
    one of its prerequisites directly, the new topic takes that link's place (prerequisites are direct ones only).
    """

    op: Literal["add_topic"]
    name: Name
    description: str
    parent_ids: list[str]
    child_ids: list[str]

    def apply(self, plan: Plan) -> list[str]:
        new = Topic(node_id=next_id(plan, "topic"), name=free_name(plan, self.name), description=self.description,
                    parent_ids=existing_ids(plan, self.parent_ids), known=False, resources=None, questions=[],
                    best_score=None, notes="")
        for child in existing_ids(plan, self.child_ids):
            t = find_topic(plan, child)
            t.parent_ids = [p for p in t.parent_ids if p not in new.parent_ids] + [new.node_id]
        plan.nodes.append(new)
        return [new.node_id]


class EditTopic(Strict):
    """A topic's new name or description; None leaves that one as it is."""

    op: Literal["edit_topic"]
    node_id: str
    name: Name | None
    description: str | None

    def apply(self, plan: Plan) -> list[str]:
        t = find_topic(plan, self.node_id)
        if self.name is not None:
            t.name = free_name(plan, self.name, t.node_id)
        if self.description is not None:
            t.description = self.description
        return []


class RelinkTopic(Strict):
    """A topic's prerequisites, replaced."""

    op: Literal["relink_topic"]
    node_id: str
    parent_ids: list[str]

    def apply(self, plan: Plan) -> list[str]:
        find_topic(plan, self.node_id).parent_ids = existing_ids(plan, self.parent_ids)
        return []


class DeleteTopic(Strict):
    """A topic removed; topics that needed it need its prerequisites instead."""

    op: Literal["delete_topic"]
    node_id: str

    def apply(self, plan: Plan) -> list[str]:
        gone = find_topic(plan, self.node_id)
        for t in plan.nodes:
            if gone.node_id in t.parent_ids:
                inherited = [p for p in t.parent_ids if p != gone.node_id] + gone.parent_ids
                t.parent_ids = list(dict.fromkeys(p for p in inherited if p != t.node_id))
        plan.nodes = [t for t in plan.nodes if t is not gone]
        return []


class MarkKnown(Strict):
    """A topic marked as already known (so completed), or unmarked."""

    op: Literal["mark_known"]
    node_id: str
    known: bool

    def apply(self, plan: Plan) -> list[str]:
        find_topic(plan, self.node_id).known = self.known
        return []


class HideSource(Strict):
    """A source hidden from the map or shown again; it is still searched (turning one off is a setting)."""

    op: Literal["hide_source"]
    source_id: str
    hidden: bool

    def apply(self, plan: Plan) -> list[str]:
        source = next((s for s in plan.sources if s.source_id == self.source_id), None)
        if source is None:
            raise PlanError([f"There is no source {self.source_id}."])
        source.hidden = self.hidden
        return []


class HideResource(Strict):
    """One resource hidden or shown again; nothing is deleted this way."""

    op: Literal["hide_resource"]
    resource_id: str
    hidden: bool

    def apply(self, plan: Plan) -> list[str]:
        found = next((r for t in plan.nodes for r in t.resources or [] if r.resource_id == self.resource_id), None)
        if found is None:
            raise PlanError([f"There is no resource {self.resource_id}."])
        found.hidden = self.hidden
        return []


class RedoTopic(Strict):
    """A topic researched again after Apply: new resources and a new quiz."""

    op: Literal["redo_topic"]
    node_id: str

    def apply(self, plan: Plan) -> list[str]:
        find_topic(plan, self.node_id)   # it must exist; research replaces its content later
        return [self.node_id]


Change = Annotated[AddTopic | EditTopic | RelinkTopic | DeleteTopic | MarkKnown | HideSource | HideResource | RedoTopic,
                   Field(discriminator="op")]
CHANGES = TypeAdapter(list[Change])


def check_changes(plan: Plan, changes: list) -> list[str]:
    """What would be wrong with making these changes together, without making them; [] if Apply can make them.

    Check a card's changes as one list: two changes that each pass alone can still clash (two relinks making a loop).
    """
    try:
        apply_changes(plan, changes)
    except PlanError as e:
        return e.problems
    return []


def apply_changes(plan: Plan, changes: list) -> tuple[Plan, list[str]]:
    """The plan with every change made, and the topics that now need research. All or nothing: PlanError says
    what is wrong if any change can't be made, and the plan given is never changed.
    """
    changes = parse_as(CHANGES, changes, "changes")
    work = plan.model_copy(deep=True)
    research = []
    for i, change in enumerate(changes, start=1):
        try:
            research += change.apply(work)
        except PlanError as e:
            raise PlanError([f"Change {i}: {p}" if len(changes) > 1 else p for p in e.problems]) from None
    problems = check_plan(work)
    if problems:
        raise PlanError(problems)
    if changes:
        work.updated_at = now()
    remaining = {t.node_id for t in work.nodes}
    return work, [n for n in dict.fromkeys(research) if n in remaining]


class NewResource(Strict):
    """A search result a researcher kept. The tools copy it from their own results by the result's id, so its url
    and name always come from a search, never from the model.
    """

    type: Literal["video", "article", "course", "paper"]
    source_id: str
    name: Name
    url: str = Field(pattern=LINK)
    description: str


class NewQuestion(Strict):
    """A quiz question a researcher wrote; resource is the position (from 0) of the kept resource it draws on."""

    question: str = Field(min_length=1, pattern=r"\S")
    options: list[str] = Field(min_length=2)
    answer_index: int
    explanation: str
    resource: int | None

    @model_validator(mode="after")
    def answer_is_an_option(self):
        if not 0 <= self.answer_index < len(self.options):
            raise ValueError(f"answer_index {self.answer_index} is not one of the {len(self.options)} options")
        return self


NEW_RESOURCES, NEW_QUESTIONS = TypeAdapter(list[NewResource]), TypeAdapter(list[NewQuestion])


def write_research(plan: Plan, node_id: str, resources: list, questions: list) -> Plan:
    """The plan with one topic's research replaced: new ids for every resource and question, the quiz score reset,
    and done and hidden kept for a URL found again (a URL kept twice is kept once). The plan given is never changed.
    """
    resources = parse_as(NEW_RESOURCES, resources, "resources")
    questions = parse_as(NEW_QUESTIONS, questions, "questions")
    work = plan.model_copy(deep=True)
    t = find_topic(work, node_id)
    stamp = now()
    listed = {s.source_id for s in work.sources}
    for r in resources:
        if r.source_id not in listed and r.source_id in SOURCES:   # a plan made before this source existed
            work.sources.append(Source(source_id=r.source_id, name=SOURCES[r.source_id], hidden=False,
                                       status="pending", detail="", updated_at=stamp))
            listed.add(r.source_id)

    before = {r.url: r for r in t.resources or []}
    kept = {}   # url → its resource; a URL kept twice is kept once
    for r in resources:
        if r.url in kept:
            continue
        old = before.get(r.url)
        kept[r.url] = Resource(resource_id=next_id(work, "resource", node_id), type=r.type, source_id=r.source_id,
                               name=r.name, url=r.url, description=r.description, hidden=old.hidden if old else False,
                               done=old.done if old else False, updated_at=stamp)
    new_questions = []
    for i, q in enumerate(questions, start=1):
        if q.resource is not None and q.resource not in range(len(resources)):
            raise PlanError([f"Question {i} draws on resource {q.resource}, but there are only {len(resources)} (from 0)."])
        new_questions.append(Question(
            question_id=next_id(work, "question", node_id), question=q.question, options=q.options,
            answer_index=q.answer_index, explanation=q.explanation,
            resource_id=None if q.resource is None else kept[resources[q.resource].url].resource_id))
    t.resources = list(kept.values())
    t.questions = new_questions
    t.best_score = None
    work.updated_at = stamp
    problems = check_plan(work)
    if problems:
        raise PlanError(problems)
    return work


VIDEO_LINK = re.compile(r"https://www\.youtube\.com/watch\?v=([A-Za-z0-9_-]{11})")   # the only form search_videos stores


def video_id(url: str) -> str | None:
    """The YouTube video id in a link of the one form Mapper stores, or None for any other link."""
    found = VIDEO_LINK.fullmatch(url)
    return found.group(1) if found else None


def old_videos(plan: Plan, today: datetime | None = None) -> dict[str, str]:
    """YouTube videos last checked more than 30 days ago (YouTube's terms), as resource id → video id.

    A resource's updated_at is when it was last checked, so nothing else may change it (not even checking it off).
    """
    today = today or datetime.now(timezone.utc)
    limit = timedelta(days=LIMITS["youtube_refresh_days"])
    out = {}
    for t in plan.nodes:
        for r in t.resources or []:
            vid = video_id(r.url)
            if r.type != "video" or vid is None:
                continue
            checked = datetime.fromisoformat(r.updated_at.replace("Z", "+00:00"))
            if today - checked > limit:
                out[r.resource_id] = vid
    return out


def refresh_videos(plan: Plan, gone: set[str], fresh: dict[str, tuple[str, str]]) -> Plan:
    """The plan after a YouTube check (videos.list) of what old_videos found: videos YouTube no longer has are removed,
    the only resources ever deleted, and their quiz links cleared; the rest get YouTube's current title and
    description, checked now.
    """
    work = plan.model_copy(deep=True)
    stamp = now()
    for t in work.nodes:
        if t.resources is not None:
            t.resources = [r for r in t.resources if r.resource_id not in gone]
        for r in t.resources or []:
            if r.resource_id in fresh:
                title, description = fresh[r.resource_id]
                if title.strip():   # keep the old name rather than store a blank one
                    r.name = clean_name(title)
                r.description = description
                r.updated_at = stamp
        for q in t.questions:
            if q.resource_id in gone:
                q.resource_id = None
    work.updated_at = stamp
    return work
