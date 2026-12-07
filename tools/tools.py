"""The tools the agents call. Thin wrappers: each checks the budget, calls tools.search or plan.py, and returns JSON
for its agent. None raises: a failed search becomes a short reason, so one topic can't sink the rest.

Every search result gets a short id (r1, r2, ...). An agent keeps a result by its id, and Python copies the link
and title from Context.found, so every link in a plan comes from a search, never from a model.
"""

import asyncio
import json
import math
from dataclasses import dataclass, field
from typing import Awaitable, Callable

from agents import RunContextWrapper, function_tool
from agents.tool_context import ToolContext
from pydantic import Field

from config import (FILTERS, GO_TO_SITES, LIMITS, OUTLINE_SITES, SETTINGS, TESTING, TIMEOUTS, Choice, Flag, Num,
                    fit)
from plan import (CHANGES, Change, Plan, PlanError, Strict, Syllabus, check_changes, new_plan, parse_as,
                  status, video_id)
from tools.budget import Keeper
from tools.search import (Result, SearchError, arxiv_search, clean, hf_papers_search, mit_learn_search, tavily_search,
                          youtube_check, youtube_search)


class TopicQuery(Strict):
    """One topic to search for, and the words to search with."""

    node_id: str
    query: str


class TopicBrief(Strict):
    """What the lead asks a researcher to look for in one topic, beyond its name and description."""

    node_id: str
    focus: str


class SettingChange(Strict):
    """One setting (a key of config.SETTINGS) and the value it would change to."""

    setting: str
    value: int | bool | str


class FilterChange(Strict):
    """One filter (a topic status, a resource type or a source, from config.FILTERS) and whether the map shows it."""

    filter: str = Field(description="One of: " + ", ".join(FILTERS) + ".")
    shown: bool


class SettingsCard(Strict):
    """Settings and filters to change together, on one card with Apply."""

    settings: list[SettingChange]
    filters: list[FilterChange]


@dataclass
class Context:
    """What one job's tools share, reached through the Agents SDK's RunContextWrapper."""

    settings: dict                                  # clamped by config.clamp
    keeper: Keeper
    plan: Plan | None = None                        # None until a syllabus is approved
    built_with: dict | None = None                  # the model settings a new plan records
    research_all: Callable[..., Awaitable[str]] | None = None   # workflow.build's, which research_topics runs
    research_started: bool = False                  # research_topics ran this round; build clears it before a redo
    to_research: set[str] = field(default_factory=set)          # the topics this round may research (build sets it)
    found: dict[str, Result] = field(default_factory=dict)      # every search result, by its id
    searched: dict[tuple[str, str], dict] = field(default_factory=dict)   # (tool, topic) → this round's answer,
                                                                          # reused free within the round
    earlier: dict[tuple[str, str], dict] = field(default_factory=dict)    # answers that worked in earlier rounds, used
                                                                          # when a redo's search fails or is refused
    cards: list[dict] = field(default_factory=list)             # proposals the user sees, to Approve or Apply

    def numbered(self, results: list[Result]) -> list[dict]:
        """Results as an agent sees them, cleaned, each under a new id it can keep the result by."""
        out = []
        for r in clean(results):
            result_id = f"r{len(self.found) + 1}"
            self.found[result_id] = r
            out.append({"id": result_id, "type": r.type, "source": r.source_id, "title": r.title,
                        "text": r.description})
        return out


async def guarded(ctx: Context, budget: str | None, search, *args):
    """One search, if the budget setting allows it (None: no budget): what it returns, or a short reason it returned
    nothing. A failure, a timeout (the budget check included) or a reply in a shape we didn't expect becomes the reason.
    """
    async def take_then_search():
        if budget:
            refused = await ctx.keeper.take(budget)
            if refused:
                return refused
        return await search(*args)

    try:
        return await asyncio.wait_for(take_then_search(), ctx.settings["tool_s"])
    except SearchError as e:
        return f"{e.service}: {e.reason}"
    except asyncio.TimeoutError:
        return "timed out"
    except Exception:   # a reply in a shape the service doesn't document, or the stored counts unreachable
        return "failed"


def joined(first, second):
    """Two searches' results together; when one failed, the other's; when both failed, the first's reason."""
    if isinstance(first, str):
        return second if isinstance(second, list) else first
    return first + second if isinstance(second, list) else first


async def each_topic(ctx: Context, tool: str, topics: list[TopicQuery], search_new) -> str:
    """A search tool's answer, one entry per topic. search_new(topics) searches the topics this tool hasn't searched
    yet this round and returns what each found; a topic it already searched this round gets that answer again, free,
    and a search that fails or is refused on a redo keeps the answer that worked before (round one may use the budget).
    """
    unsearched = {t.node_id: t for t in topics if (tool, t.node_id) not in ctx.searched}   # each topic once
    new = list(unsearched.values())
    for t, found in zip(new, await search_new(new)):
        if isinstance(found, str):
            failed = {"node_id": t.node_id, "error": found}
            ctx.searched[(tool, t.node_id)] = ctx.earlier.get((tool, t.node_id), failed)
        else:
            ctx.searched[(tool, t.node_id)] = {"node_id": t.node_id, "results": ctx.numbered(found)}
    return json.dumps([ctx.searched[(tool, t.node_id)] for t in topics])


PROPOSALS = {"propose_syllabus": ("syllabus", Syllabus), "propose_changes": ("changes", CHANGES),
             "propose_settings": ("card", SettingsCard)}


def tool_error(ctx: ToolContext[Context], error: Exception) -> str:
    """What an agent is told when a call fails outside the tool's own checks, such as arguments that don't fit. The
    SDK doesn't say what doesn't fit, so a proposal's arguments are checked again by plan.py, which does.
    """
    if ctx.tool_name in PROPOSALS:
        name, kind = PROPOSALS[ctx.tool_name]
        try:
            parse_as(kind, json.loads(ctx.tool_arguments)[name], name)
        except PlanError as e:
            return json.dumps({"problems": e.problems})
        except (ValueError, KeyError, TypeError):   # not JSON, or not an object with that argument
            pass
    return json.dumps({"error": str(error)})


# ---- the mapper's tools

@function_tool(timeout=TIMEOUTS["search_syllabi_s"], failure_error_function=tool_error)
async def search_syllabi(ctx: RunContextWrapper[Context], subject: str) -> str:
    """Search course outlines for a subject (MIT OpenCourseWare, OpenStax, LibreTexts, Khan Academy, Wikipedia) and
    MIT Learn's courses, to choose and order its topics. The results are for reading only; none is kept.

    Args:
        subject: the subject, in a few words.
    """
    c = ctx.context
    refused = await c.keeper.take("outline_searches")
    if refused:
        return json.dumps({"error": refused})
    outlines, courses = await asyncio.gather(guarded(c, "tavily_credits", tavily_search, subject, OUTLINE_SITES),
                                             guarded(c, "mit_learn_calls", mit_learn_search, subject))
    answer = {}
    for name, found in (("outlines", outlines), ("courses", courses)):
        if isinstance(found, str):
            answer[name] = {"error": found}
        else:
            answer[name] = [{"title": r.title, "source": r.source_id, "text": r.description} for r in clean(found)]
    return json.dumps(answer)


@function_tool(failure_error_function=tool_error)
async def propose_syllabus(ctx: RunContextWrapper[Context], syllabus: Syllabus) -> str:
    """Propose a new map: its topics in order, each with a description and its prerequisites (other topics' names).
    If it holds together, the user sees it as a card with Approve; if not, you get the problems to fix.

    Args:
        syllabus: the subject, its scope, who it is for, its topics (4 to 24, none with a blank name), what the
            user knows, wants included or excluded, and sources to hide.
    """
    c = ctx.context
    if len(syllabus.topics) > c.settings["topics"]:
        return json.dumps({"problems": [f"The syllabus has {len(syllabus.topics)} topics; the settings allow at most "
                                        f"{c.settings['topics']}."]})
    try:
        plan = new_plan(syllabus, c.built_with)
    except PlanError as e:
        return json.dumps({"problems": e.problems})
    c.cards.append({"kind": "syllabus", "plan": plan.model_dump()})
    return json.dumps({"shown": "The user sees the syllabus as a card with Approve."})


@function_tool(failure_error_function=tool_error)
async def propose_changes(ctx: RunContextWrapper[Context], changes: list[Change]) -> str:
    """Propose changes to the map, shown together on one card with Apply: they are made together or not at all. If
    they can't all be made, you get the problems instead.

    Args:
        changes: the changes, naming topics, resources and sources by the ids read_plan gives.
    """
    c = ctx.context
    if c.plan is None:
        return json.dumps({"problems": ["There's no map yet: propose a syllabus first."]})
    if not changes:
        return json.dumps({"problems": ["Propose at least one change."]})
    data = [change.model_dump() for change in changes]
    problems = check_changes(c.plan, data)
    if problems:
        return json.dumps({"problems": problems})
    c.cards.append({"kind": "changes", "changes": data})
    return json.dumps({"shown": "The user sees the changes as a card with Apply."})


def allowed(rule: Num | Choice | Flag) -> str:
    """The values a setting takes, in words."""
    if isinstance(rule, Flag):
        return "true or false"
    if isinstance(rule, Choice):
        return "one of " + ", ".join(rule.options)
    if rule.step > 1:
        return f"a whole number from {rule.min} to {rule.max}, in steps of {rule.step}"
    return f"a whole number from {rule.min} to {rule.max}"


@function_tool(failure_error_function=tool_error)
async def propose_settings(ctx: RunContextWrapper[Context], card: SettingsCard) -> str:
    """Propose changes to the settings and filters, shown together on one card with Apply, when the learner asks:
    for example, when YouTube's daily stop or Tavily's monthly plan is near, a lower youtube_searches or
    tavily_credits for each build, or 0 to turn a source off; or the look (theme, glass, celebrations). scope is a
    preset that also sets topics and each source's calls per build to its size. Filters only change what the map
    shows for now: topics by status, resources by type or by source (to hide a source in the map itself, use
    propose_changes). If any change can't be made, you get the problems instead.

    Args:
        card: the settings, each with a value inside its range, and the filters, each shown or hidden.
    """
    c = ctx.context
    problems = []
    if not card.settings and not card.filters:
        problems.append("Propose at least one change.")
    testing = c.settings["testing"]
    for change in card.settings:
        if change.setting == "testing":
            testing = change.value   # Testing mode as the card leaves it, which decides what it locks
    for change in card.settings:
        rule = SETTINGS.get(change.setting)
        if rule is None:
            problems.append(f"{change.setting} isn't a setting.")
            continue
        fitted = fit(rule, change.value)
        if fitted != change.value or type(fitted) is not type(change.value):
            problems.append(f"{change.setting} takes {allowed(rule)}, not {json.dumps(change.value)}.")
        elif testing and (change.setting in TESTING or change.setting == "scope"):   # the menu locks Scope too
            problems.append(f"{change.setting} is locked while Testing mode is on.")
    for change in card.filters:
        if change.filter not in FILTERS:
            problems.append(f"{change.filter} isn't a filter; the filters are {', '.join(FILTERS)}.")
    if problems:
        return json.dumps({"problems": problems})
    c.cards.append({"kind": "settings", **card.model_dump()})
    return json.dumps({"shown": "The user sees the changes as a card with Apply."})


@function_tool(failure_error_function=tool_error)
async def read_plan(ctx: RunContextWrapper[Context]) -> str:
    """The map as it is now: its sources, and its topics with their resources, by the ids changes name them by."""
    plan = ctx.context.plan
    if plan is None:
        return json.dumps({"error": "There's no map yet."})
    sources = [{"source_id": s.source_id, "name": s.name, "hidden": s.hidden, "status": s.status}
               for s in plan.sources]
    hidden = {s.source_id for s in plan.sources if s.hidden}
    topics = []
    for t in plan.nodes:
        resources = None   # not researched yet
        if t.resources is not None:
            resources = [{"resource_id": r.resource_id, "type": r.type, "name": r.name, "hidden": r.hidden}
                         for r in t.resources]
        topics.append({"node_id": t.node_id, "name": t.name, "description": t.description,
                       "parent_ids": t.parent_ids, "known": t.known, "status": status(t, hidden),
                       "resources": resources, "questions": len(t.questions)})
    return json.dumps({"name": plan.name, "scope": plan.scope, "sources": sources, "topics": topics})


# ---- the lead's tool

@function_tool(timeout=TIMEOUTS["research_topics_s"], failure_error_function=tool_error)
async def research_topics(ctx: RunContextWrapper[Context], topics: list[TopicBrief]) -> str:
    """Research the topics, each with the focus you wrote: Python splits them in order among the researchers, who
    work at the same time. Call it once, with every topic.

    Args:
        topics: every topic to research, in the order given, each with its focus.
    """
    c = ctx.context
    if c.research_started:   # Gemini may ask for two calls at once: LiteLLM doesn't pass on parallel_tool_calls
        return json.dumps({"error": "research_topics already ran this round; it runs once, with every topic."})
    asked = {t.node_id: t for t in topics if t.node_id in c.to_research}   # each topic asked for, once
    unique = list(asked.values())
    if not unique:
        return json.dumps({"error": "Give every topic you were given, by its id, each with its focus."})
    c.research_started = True
    size = math.ceil(len(unique) / c.settings["researchers"])
    groups = [unique[start:start + size] for start in range(0, len(unique), size)]
    return await c.research_all(groups)


# ---- the researchers' tools

@function_tool(failure_error_function=tool_error)
async def search_articles(ctx: RunContextWrapper[Context], topics: list[TopicQuery]) -> str:
    """Search for articles on each topic: the go-to sites first (MIT OpenCourseWare, Wikipedia, Khan Academy,
    OpenStax, LibreTexts, Instructables), and the open web as well when they find too few.

    Args:
        topics: every topic to search for, each with the words to search with.
    """
    c = ctx.context

    async def articles(query: str):
        found = await guarded(c, "tavily_credits", tavily_search, query, GO_TO_SITES)
        if isinstance(found, list) and len(clean(found)) >= LIMITS["few_articles"]:
            return found
        return joined(found, await guarded(c, "tavily_credits", tavily_search, query, None))

    async def search_new(new: list[TopicQuery]):
        return await asyncio.gather(*(articles(t.query) for t in new))

    return await each_topic(c, "articles", topics, search_new)


@function_tool(failure_error_function=tool_error)
async def search_videos(ctx: RunContextWrapper[Context], topics: list[TopicQuery]) -> str:
    """Search YouTube for videos on each topic. Videos that are private, can't be embedded, or last a minute or less
    are left out.

    Args:
        topics: every topic to search for, each with the words to search with.
    """
    c = ctx.context

    async def search_new(new: list[TopicQuery]):
        found = await asyncio.gather(*(guarded(c, "youtube_searches", youtube_search, t.query) for t in new))
        ids = []   # every video found, for one check
        for results in found:
            if isinstance(results, list):
                ids += [video_id(r.url) for r in results if video_id(r.url)]
        checked = await guarded(c, None, youtube_check, ids) if ids else {}
        if isinstance(checked, str):   # the check failed: keep what the search found (only public, embeddable videos)
            return found
        out = []
        for results in found:
            if isinstance(results, str):   # this topic's search failed: its reason stays
                out.append(results)
                continue
            kept = []   # the usable videos, with the check's title and full description
            for r in results:
                video = checked.get(video_id(r.url))
                if video and video.usable:
                    kept.append(Result(r.source_id, r.type, r.url, video.title, video.description))
            out.append(kept)
        return out

    return await each_topic(c, "videos", topics, search_new)


@function_tool(failure_error_function=tool_error)
async def search_courses(ctx: RunContextWrapper[Context], topics: list[TopicQuery]) -> str:
    """Search MIT Learn for free courses on each topic (each course's title and link only).

    Args:
        topics: every topic to search for, each with the words to search with.
    """
    c = ctx.context

    async def search_new(new: list[TopicQuery]):
        return await asyncio.gather(*(guarded(c, "mit_learn_calls", mit_learn_search, t.query) for t in new))

    return await each_topic(c, "courses", topics, search_new)


@function_tool(failure_error_function=tool_error)
async def search_papers(ctx: RunContextWrapper[Context], topics: list[TopicQuery], hugging_face: bool) -> str:
    """Search arXiv for research papers on the topics papers suit, and Hugging Face Papers too for AI subjects.

    Args:
        topics: only the topics papers suit, each with the words to search with.
        hugging_face: true for AI and machine learning subjects.
    """
    c = ctx.context

    async def papers(query: str):
        if not hugging_face:
            return await guarded(c, "arxiv_calls", arxiv_search, query)
        arxiv, hugging = await asyncio.gather(guarded(c, "arxiv_calls", arxiv_search, query),
                                              guarded(c, "hugging_face_calls", hf_papers_search, query))
        return joined(arxiv, hugging)

    async def search_new(new: list[TopicQuery]):
        return await asyncio.gather(*(papers(t.query) for t in new))

    return await each_topic(c, "papers", topics, search_new)
