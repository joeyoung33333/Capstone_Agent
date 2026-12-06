"""The plan file: its fields, and the rules every plan follows.

A plan is one JSON file per map. This module reads and checks plans, and works out what is never stored: each
topic's status and level. No AI and no web calls.
"""

import json
import re
from collections import defaultdict
from collections.abc import Iterable
from datetime import datetime
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, ValidationError, model_validator

from config import LIMITS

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


class Strict(BaseModel):
    """Every part of a plan has all its fields, no others, and values of exactly the right type (no "yes" for
    true, no "26" for 26, no NaN), so a file that isn't a Mapper plan fails early and nothing is silently changed.
    """

    model_config = ConfigDict(extra="forbid", strict=True, allow_inf_nan=False)


class Source(Strict):
    """A place research looks: a go-to site's domain, youtube.com, or "web" for the open web."""

    source_id: str = Field(pattern=r"^(web|[a-z0-9-]+(\.[a-z0-9-]+)+)$")
    name: str = Field(min_length=1)
    hidden: bool
    status: Literal["ok", "nothing_found", "not_needed", "skipped", "failed", "off"]
    detail: str
    updated_at: Time


class Resource(Strict):
    """A video, article, course or paper kept for a topic; its url and name come from a search result."""

    resource_id: str = Field(pattern=rf"^n{ID_DIGITS}-r{ID_DIGITS}$")
    type: Literal["video", "article", "course", "paper"]
    source_id: str
    name: str = Field(min_length=1)
    url: str = Field(pattern=r"^https?://\S+$")
    description: str
    hidden: bool
    done: bool
    updated_at: Time


class Question(Strict):
    """A multiple-choice quiz question; resource_id is the resource it draws on, if any."""

    question_id: str = Field(pattern=rf"^n{ID_DIGITS}-q{ID_DIGITS}$")
    question: str = Field(min_length=1)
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
    name: str = Field(min_length=1)
    description: str
    parent_ids: list[str]
    known: bool
    resources: list[Resource] | None   # None: not researched yet; []: searched, nothing kept
    questions: list[Question]
    best_score: Score | None           # None: the quiz was never taken
    notes: str


class Brief(Strict):
    """What the user asked for beyond the subject."""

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
    name: str = Field(min_length=1)
    scope: Literal["focused", "standard", "overview"]
    updated_at: Time
    next_number: int = Field(ge=1, le=1_000_000)   # every new id takes this number, so ids are never reused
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
    plan, problems = validated(data)
    problems = problems or check_plan(plan)
    if problems:
        raise PlanError(problems)
    return plan


def no_constant(name: str):
    """Refuse NaN and Infinity, which Python's JSON reader accepts but JSON itself doesn't."""
    raise ValueError(f"{name} isn't allowed in JSON")


def validated(data) -> tuple[Plan | None, list[str]]:
    """The plan in data with every field checked, or None and a readable problem for each field that's wrong."""
    if not isinstance(data, dict):
        return None, ["The file isn't a Mapper plan: it should be one JSON object."]
    try:
        return Plan.model_validate(data), []
    except ValidationError as e:
        problems, places = [], set()
        for err in e.errors():
            place = where(err["loc"], unknown_field=err["type"] == "extra_forbidden")
            if place not in places:   # one problem per field, even when Pydantic reports several
                places.add(place)
                problems.append(f"{place}: {readable(err)}")
        return None, problems


def where(loc: tuple, unknown_field: bool = False) -> str:
    """A field's place in the file, written as nodes[4].best_score, leaving out Pydantic's type names.

    For an unknown field the last part is the field's own name, so it is always kept.
    """
    out = ""
    for i, part in enumerate(loc):
        if isinstance(part, int):
            out += f"[{part}]"
        elif (part in ("int", "float", "str") or "[" in part) and not (unknown_field and i == len(loc) - 1):
            continue
        else:
            out += f".{part}" if out else part
    return out or "plan"


def readable(err: dict) -> str:
    """Pydantic's message, without the regular expression or its "Value error" prefix."""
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
    plan, problems = validated(plan.model_dump(warnings=False))
    if problems:
        return problems
    topics = {t.node_id: t for t in plan.nodes}
    sources = defaultdict(int)
    for s in plan.sources:
        sources[s.source_id] += 1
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

    for node_id in [must_have_results] if isinstance(must_have_results, str) else must_have_results:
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


def levels(plan: Plan) -> dict[str, int]:
    """Each topic's level: 0 with no prerequisites, else one more than its deepest prerequisite.

    Computed whenever needed and never stored. Missing and self prerequisites are ignored; a loop raises ValueError.
    """
    loop = find_loop(plan)
    if loop:
        raise ValueError("Prerequisites go in a loop: " + " → ".join(loop))
    parents = {t.node_id: [p for p in t.parent_ids if p != t.node_id] for t in plan.nodes}
    level: dict[str, int] = {}

    def visit(node: str) -> int:
        if node not in level:
            known = [p for p in parents[node] if p in parents]
            level[node] = 1 + max(map(visit, known)) if known else 0
        return level[node]

    for node in parents:
        visit(node)
    return level


def status(topic: Topic) -> str:
    """not_started, in_progress or completed. Completed: marked known, or every visible video checked and the quiz
    taken. In progress: any visible resource checked, or the quiz taken. An article starts a topic, never completes it.
    """
    shown = [r for r in topic.resources or [] if not r.hidden]
    videos = [r for r in shown if r.type == "video"]
    quiz_taken = topic.best_score is not None
    if topic.known or (quiz_taken and all(v.done for v in videos)):
        return "completed"
    if quiz_taken or any(r.done for r in shown):
        return "in_progress"
    return "not_started"
