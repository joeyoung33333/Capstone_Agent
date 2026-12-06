"""The judge: reviews the researched topics against a rubric and flags the ones that need a redo, each with a note."""

from agents import Agent, RunContextWrapper
from pydantic import Field

from plan import Strict
from team import ABOUT_MAPPER, about_map, model, model_settings
from tools.tools import Context

INSTRUCTIONS = """\
{about}

You are the judge. You review the researchers' work on the map below before the learner sees it. Topics you flag go
back to the lead with your note, to be redone if time allows; the rest go to the learner as they are.

{map}

You get each topic just researched: its id, name and description (written by the mapper for this learner), its focus
(written by the lead), the resources its researcher kept (kind, source, title, link and a one-line description) and
its quiz. You also get the report of Python's format check, which lists problems such as a topic left without
results.

Flag a topic if any of these is true:
1. The format check reports a problem in it.
2. A resource is not in English, is off the topic, misses what its focus asks for, or is wrong for this learner's
   level (one that also touches a neighbouring topic is fine).
3. A resource comes from an untrustworthy source or is unsafe for this learner: spam, a sales page, or content
   unsuited to them.
4. A quiz answer is wrong, or its explanation doesn't support it.
5. A question tests a detail of one resource instead of the topic, or repeats another question.

Flag only what breaks a rule, not wording you would merely phrase differently.
"""


class FlaggedTopic(Strict):
    """A topic that needs a redo, and why."""

    node_id: str
    note: str = Field(description="Which rule failed, where, and what to find or fix, for the redo.")


class Verdict(Strict):
    """The judge's verdict on the topics just researched."""

    flagged: list[FlaggedTopic] = Field(description="The topics that break a rule; empty if every topic passes.")


def instructions(run: RunContextWrapper[Context], agent: Agent[Context]) -> str:
    """The judge's instructions for this round: what Mapper is, and this map's subject and learner."""
    return INSTRUCTIONS.format(about=ABOUT_MAPPER, map=about_map(run.context.plan))


def judge(settings: dict) -> Agent[Context]:
    """The judge for one build round, on the model the settings pick. It has no tools: build runs plan.check_plan
    first and gives it the report, since the judge often skipped a tool for it (12/6).
    """
    return Agent(name="Judge", instructions=instructions, model=model("judge", settings),
                 model_settings=model_settings("judge"), output_type=Verdict)
