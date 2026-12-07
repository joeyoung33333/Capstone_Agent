"""The lead: writes each approved topic's focus for its researcher and starts the research."""

from dataclasses import replace

from agents import Agent, RunContextWrapper, StopAtTools

from team import ABOUT_MAPPER, about_map, model, model_settings
from tools.tools import Context, research_topics

INSTRUCTIONS = """\
{about}

You are the lead. The learner has approved the map below, and your job is to hand its topics to the researchers.

{map}

You get the topics to research, each with its id, name, prerequisites and a one-sentence description the mapper wrote
for this learner; on a redo, also why each is redone: the judge's note on what to fix, or that its research failed.

For each topic, write its focus: one or two sentences telling its researcher what this learner needs from it, at the
level its description sets, and what to leave to neighbouring topics. On a redo, the focus must say how to fix what
the note says.

Then call research_topics with every topic and its focus, in the order given.
"""


def instructions(ctx: RunContextWrapper[Context], agent: Agent[Context]) -> str:
    """The lead's instructions for this round: what Mapper is, and this map's subject and learner."""
    return INSTRUCTIONS.format(about=ABOUT_MAPPER, map=about_map(ctx.context.plan))


def lead(settings: dict) -> Agent[Context]:
    """The lead for one build round. It must call research_topics, and its run ends there."""
    return Agent(name="Lead", instructions=instructions, model=model("lead", settings),
                 model_settings=replace(model_settings("lead"), tool_choice="required"), tools=[research_topics],
                 tool_use_behavior=StopAtTools(stop_at_tool_names=["research_topics"]))
