"""One build: the lead writes each topic's focus, the researchers search at the same time, and the judge reviews their
work; the topics it flags (and any the round couldn't research or left without resources) are redone while a redo
round and the time allow.

Python runs every stage, each within its own limit and the build's (build_s), and writes each researcher's topics into
the plan as it finishes, so the page redraws them. Events, besides the Activity rows: "plan" after each write (the
plan, and the topics just written), "flagged" before a redo (the topics and why), and "built" at the end (what the
build did and, if it had problems, a message for the chat with any settings card). If the lead can't start the
research on the first round, every topic is flagged with why.
"""

import asyncio
import json
import time
from collections import Counter, defaultdict

from agents import Runner

from config import GO_TO_SITES, LIMITS, TIMEOUTS, clamp
from plan import Plan, PlanError, check_plan, find_topic, now, write_research
from team.judge import judge
from team.lead import lead
from team.researcher import ResearchedTopic, researcher
from tools.budget import USED_UP, Keeper
from tools.tools import Context, TopicBrief
from workflow.chat import describe_cards, more_time_card
from workflow.events import Job, TraceHooks, why

# Each source the researchers search: the tool that searches it (as in Context.searched) and the setting that turns
# it off. The open web and Hugging Face are searched only sometimes, inside another search, so that search's answer
# can't say they found nothing or failed.
SEARCHED_BY = {
    **{site: ("articles", "tavily_credits") for site in (*GO_TO_SITES, "web")},
    "youtube.com": ("videos", "youtube_searches"),
    "learn.mit.edu": ("courses", "mit_learn_calls"),
    "arxiv.org": ("papers", "arxiv_calls"),
    "huggingface.co": ("papers", "hugging_face_calls"),
}
INSIDE_ANOTHER = {"web", "huggingface.co"}
TIME_LIMITS = {"lead": "lead_s", "researcher": "researcher_s", "judge": "judge_s"}   # each agent's setting


def after_build(plan: Plan, settings: dict, flagged: dict[str, str], unchecked: list[str], out_of_time: set[str],
                failed_searches: dict[str, str]) -> dict:
    """What the chat says after a build with problems (user 12/6): a message, which the mapper reads too, and a
    settings card giving more time to whatever ran out of it, where its setting can go higher. {} after a clean build.
    failed_searches: the sources whose searches all failed during this build, by name, with why.
    """
    names = {t.node_id: t.name for t in plan.nodes}
    parts = []
    if flagged:
        by_note = defaultdict(list)   # topics that need work for the same reason are named together
        for node_id, note in flagged.items():
            by_note[note.rstrip(".")].append(names[node_id])
        needs = [f"{', '.join(topics)} ({note})" for note, topics in by_note.items()]
        parts.append("These topics still need work: " + "; ".join(needs) + ".")
    if unchecked:
        parts.append("The judge couldn't check " + ", ".join(names[n] for n in unchecked) + ".")
    if failed_searches:
        failed = [f"{name} ({reason})" for name, reason in failed_searches.items()]
        parts.append("Searches failed: " + "; ".join(failed) + ".")
    if not parts:
        return {}
    ran_out = [TIME_LIMITS[what] for what in sorted(out_of_time)]
    card = more_time_card(settings, ran_out, "More time for what ran out of it.")
    return {"message": " ".join(parts), "card": card, "cards": describe_cards([card]) if card else ""}


def lead_input(plan: Plan, node_ids: list[str], notes: dict[str, str]) -> str:
    """The topics the lead hands out: each with its id, name, prerequisites and description, and on a redo why it is
    redone.
    """
    names = {t.node_id: t.name for t in plan.nodes}
    lines = ["Topics to research:"]
    for node_id in node_ids:
        t = find_topic(plan, node_id)
        after = ""
        if t.parent_ids:
            after = " (after " + ", ".join(names[p] for p in t.parent_ids) + ")"
        note = f" Redo because: {notes[node_id]}" if node_id in notes else ""
        lines.append(f"- {t.node_id}: {t.name}{after}. {t.description}{note}")
    return "\n".join(lines)


def researcher_input(plan: Plan, group: list[TopicBrief]) -> str:
    """A researcher's topics: each with its id, name, description and the lead's focus."""
    lines = ["Your topics:"]
    for brief in group:
        t = find_topic(plan, brief.node_id)
        lines.append(f"- {t.node_id}: {t.name}. {t.description} Focus: {brief.focus}")
    return "\n".join(lines)


def judge_input(plan: Plan, node_ids: list[str], focus: dict[str, str], report: list[str]) -> str:
    """The topics just researched, as the judge reads them, and the format check's report."""
    topics = []
    for node_id in node_ids:
        t = find_topic(plan, node_id)
        topics.append({
            "node_id": t.node_id, "name": t.name, "description": t.description, "focus": focus[node_id],
            "resources": [{"type": r.type, "source": r.source_id, "title": r.name, "url": r.url,
                           "description": r.description} for r in t.resources],
            "quiz": [{"question": q.question, "options": q.options, "answer_index": q.answer_index,
                      "explanation": q.explanation} for q in t.questions]})
    return json.dumps({"topics": topics, "format_check": report or ["No problems."]})


class Build:
    """One build's state: its job and Activity rows, the tools' Context, each topic's focus, and its deadline."""

    def __init__(self, job: Job, plan: Plan, settings: dict):
        self.job = job
        self.settings = clamp(settings)
        self.hooks = TraceHooks(job)
        self.ctx = Context(settings=self.settings, keeper=Keeper(self.settings), plan=plan,
                           research_all=self.research_all)
        self.deadline = time.monotonic() + self.settings["build_s"]
        self.focus = {}            # node_id → the lead's focus, for the judge
        self.failed = {}           # node_id → why this round didn't research it
        self.researched = []       # every topic written into the plan, in order
        self.out_of_time = set()   # the agents that ran out of time: lead, researcher, judge
        self.failed_searches = {}  # source name → why, for each source whose searches all failed during this build
        self.lead_timer = None     # the lead's time limit, for its own call: off once its research starts

    def left(self) -> float:
        """Seconds left before the build's limit."""
        return self.deadline - time.monotonic()

    async def run(self, topic_ids: list[str]) -> None:
        """Research the topics, judge them, and redo the flagged ones while a round and the time allow."""
        flagged = {}      # the last round's topics that still need work, and why
        unchecked = []    # topics the judge couldn't check
        todo = topic_ids
        rounds_left = self.settings["redo_rounds"]
        first = True
        while True:
            written = await self.research_round(todo, flagged, first)
            if written is None:   # the lead failed: on a redo, the first round's results stand
                if first:
                    flagged = self.failed
                break
            verdict = await self.judge_round(written, first)
            unchecked = [n for n in unchecked if n not in written]   # a topic written again is judged again
            if verdict is None:
                unchecked += written
                verdict = {}
            # Python's safety net (12/6): a topic left with no resources needs work, whatever the judge said
            empty = {n: "No resources were found." for n in written if not find_topic(self.ctx.plan, n).resources}
            flagged = {**self.failed, **empty, **verdict}
            if not flagged or not rounds_left or self.left() < LIMITS["redo_needs_s"]:
                break
            self.job.emit("flagged", {"topics": flagged})
            todo = list(flagged)
            rounds_left -= 1
            first = False
        self.ctx.plan = self.with_sources(self.ctx.plan, done=True)
        self.job.emit("plan", {"plan": self.ctx.plan.model_dump(), "written": []})
        for_chat = after_build(self.ctx.plan, self.settings, flagged, unchecked, self.out_of_time, self.failed_searches)
        self.job.emit("built", {"researched": list(dict.fromkeys(self.researched)), "flagged": flagged,
                                "unchecked": unchecked, "out_of_time": sorted(self.out_of_time), **for_chat})

    async def research_round(self, node_ids: list[str], notes: dict[str, str], first: bool) -> list[str] | None:
        """One round's research: the lead writes each topic's focus and calls research_topics, which runs the
        researchers. The topics written into the plan; a topic the round asked for but didn't write is noted in
        self.failed (with its earlier note, on a redo). None if the lead didn't start the research (after its
        retry), with every topic noted.
        """
        before = len(self.researched)
        self.failed = {}
        self.ctx.research_started = False
        self.ctx.to_research = set(node_ids)   # a topic outside the round is never researched (and its quiz reset)
        # A redo searches again, keeping what worked for when a search fails or the build's budget is used up
        self.ctx.earlier.update({key: answer for key, answer in self.ctx.searched.items() if "error" not in answer})
        self.ctx.searched = {}
        limit = self.settings["lead_s"] if first else min(self.settings["lead_s"], TIMEOUTS["lead_redo_s"])
        agent = lead(self.settings)
        text = lead_input(self.ctx.plan, node_ids, notes)
        failure = "it didn't call research_topics with a topic of the map"
        for _ in range(1 + min(self.settings["retries"], LIMITS["retries"]["lead"])):
            try:
                async with asyncio.timeout(min(limit, self.left())) as self.lead_timer:
                    await Runner.run(agent, text, context=self.ctx, hooks=self.hooks, max_turns=LIMITS["turns"]["lead"])
            except Exception as e:   # a timeout or a Vertex error
                failure = why(e)
                self.hooks.end_open_rows(error=failure)
                if isinstance(e, TimeoutError):
                    self.out_of_time.add("lead")
            finally:
                self.hooks.end_open_rows()
            if self.ctx.research_started:   # no retry once research ran: it would repeat it
                written = self.researched[before:]
                for node_id in node_ids:
                    if node_id not in written:
                        self.failed.setdefault(node_id, notes.get(node_id, "it wasn't researched"))
                return written
        self.failed = {node_id: f"the lead didn't start the research: {failure}" for node_id in node_ids}
        return None

    async def research_all(self, groups: list[list[TopicBrief]]) -> str:
        """research_topics' work: one researcher per group (at most the researchers setting), all at once. Its answer
        ends the lead's run.
        """
        self.lead_timer.reschedule(None)   # the lead's limit was for its own call; the researchers have their own
        self.focus.update({brief.node_id: brief.focus for group in groups for brief in group})
        written = await asyncio.gather(*(self.research_group(k, group) for k, group in enumerate(groups, start=1)))
        return json.dumps({"researched": [n for w in written for n in w], "failed": list(self.failed)})

    async def research_group(self, k: int, group: list[TopicBrief]) -> list[str]:
        """Researcher k's run for its group: its topics written into the plan and the page sent the plan; a topic it
        couldn't do is noted in self.failed. The topics written.
        """
        agent = researcher(self.settings).clone(name=f"Researcher {k}")
        try:
            result = await asyncio.wait_for(
                Runner.run(agent, researcher_input(self.ctx.plan, group), context=self.ctx, hooks=self.hooks,
                           max_turns=LIMITS["turns"]["researcher"]),
                min(self.settings["researcher_s"], self.left()))
        except Exception as e:   # out of time or turns, a Vertex error, or an answer that doesn't fit
            self.hooks.end_open_rows(f"r{k}", why(e))
            if isinstance(e, TimeoutError):
                self.out_of_time.add("researcher")
            self.failed.update({brief.node_id: f"Researcher {k} failed: {why(e)}" for brief in group})
            return []
        answers = {t.node_id: t for t in result.final_output.topics}
        written = []
        for brief in group:
            if brief.node_id not in answers:
                self.failed[brief.node_id] = f"Researcher {k} left it out"
                continue
            resources, questions = self.kept(answers[brief.node_id])
            try:
                self.ctx.plan = write_research(self.ctx.plan, brief.node_id, resources, questions)
            except PlanError as e:   # a question the plan can't hold, such as one with a single option
                self.failed[brief.node_id] = "; ".join(e.problems)
                continue
            written.append(brief.node_id)
        self.researched += written
        self.ctx.plan = self.with_sources(self.ctx.plan)
        self.job.emit("plan", {"plan": self.ctx.plan.model_dump(), "written": written})
        return written

    async def judge_round(self, node_ids: list[str], first: bool) -> dict[str, str] | None:
        """The judge's verdict on the topics just written, after Python's format check: the ones it flags, each with
        its note; None if it failed after its retry (or found no time left).
        """
        if not node_ids:
            return {}
        text = judge_input(self.ctx.plan, node_ids, self.focus, check_plan(self.ctx.plan, node_ids))
        limit = self.settings["judge_s"] if first else min(self.settings["judge_s"], TIMEOUTS["judge_recheck_s"])
        agent = judge(self.settings)
        for _ in range(1 + min(self.settings["retries"], LIMITS["retries"]["judge"])):
            if self.left() <= 0:
                break
            try:
                result = await asyncio.wait_for(Runner.run(agent, text, context=self.ctx, hooks=self.hooks,
                                                           max_turns=LIMITS["turns"]["judge"]),
                                                min(limit, self.left()))
                return {f.node_id: f.note for f in result.final_output.flagged if f.node_id in node_ids}
            except Exception as e:   # a timeout, a Vertex error or an answer that doesn't fit
                self.hooks.end_open_rows(error=why(e))
                if isinstance(e, TimeoutError):
                    self.out_of_time.add("judge")
            finally:
                self.hooks.end_open_rows()
        return None

    def kept(self, topic: ResearchedTopic) -> tuple[list[dict], list[dict]]:
        """A researched topic as write_research takes it: each kept result copied from this topic's own search
        results by its id, so links only ever come from its searches (an id they didn't give, or one kept twice, is
        dropped), up to the resources setting, and each question pointing at a kept resource by its position. A
        question whose answer isn't one of its options is dropped.
        """
        own = set()   # the ids of the results this topic's own searches gave
        for (_, node_id), answer in self.ctx.searched.items():
            if node_id == topic.node_id:
                own.update(result["id"] for result in answer.get("results", []))
        resources = []
        position = {}   # result id → its place in resources
        for choice in topic.resources:
            if choice.result_id not in own or choice.result_id in position:
                continue
            if len(resources) == self.settings["resources"]:
                break
            r = self.ctx.found[choice.result_id]
            position[choice.result_id] = len(resources)
            resources.append({"type": r.type, "source_id": r.source_id, "name": r.title, "url": r.url,
                              "description": choice.description})
        questions = [{"question": q.question, "options": q.options, "answer_index": q.answer_index,
                      "explanation": q.explanation, "resource": position.get(q.result_id)}
                     for q in topic.questions[:self.settings["questions"]] if 0 <= q.answer_index < len(q.options)]
        return resources, questions

    def with_sources(self, plan: Plan, done: bool = False) -> Plan:
        """The plan with each source's status after this round's answers: off when its setting is 0; failed or
        skipped when every search of it failed or found its budget used up; ok, with how many resources the plan
        keeps from it; else nothing found (not needed, for a source searched only inside another search). A source
        not searched this round keeps its status, and once a build that researched something is done, a papers
        source never searched is not needed.
        """
        work = plan.model_copy(deep=True)
        kept_count = Counter(r.source_id for t in work.nodes for r in t.resources or [])
        answers = defaultdict(list)   # tool → its answer for each topic it searched this round
        for (tool, _), answer in self.ctx.searched.items():
            answers[tool].append(answer)
        stamp = now()
        for s in work.sources:
            if s.source_id not in SEARCHED_BY:   # a source this version doesn't search, in an uploaded plan
                continue
            tool, budget = SEARCHED_BY[s.source_id]
            errors = [a["error"] for a in answers[tool] if "error" in a]
            failures = [e for e in errors if e != USED_UP]
            if self.settings[budget] == 0:
                status, detail = "off", ""
            elif not answers[tool]:
                if not (done and self.researched and s.status == "pending" and tool == "papers"):
                    continue
                status, detail = "not_needed", ""
            elif len(errors) == len(answers[tool]) and s.source_id not in INSIDE_ANOTHER:
                if failures:
                    status, detail = "failed", failures[0]
                    self.failed_searches[s.name] = failures[0]
                else:
                    status, detail = "skipped", "budget used up"
            elif kept_count[s.source_id]:
                status, detail = "ok", f"{kept_count[s.source_id]} kept"
            elif s.source_id in INSIDE_ANOTHER:
                status, detail = "not_needed", ""
            else:
                status, detail = "nothing_found", "0 kept"
            if (s.status, s.detail) != (status, detail):
                s.status = status
                s.detail = detail
                s.updated_at = stamp
        return work


async def run_build(job: Job, plan: Plan, settings: dict, topic_ids: list[str]) -> None:
    """Build these topics of the plan (the route has checked the plan and the ids), as a job's work."""
    await Build(job, plan, settings).run(topic_ids)
