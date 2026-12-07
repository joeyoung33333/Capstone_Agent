"""The mapper: agrees on a syllabus with the learner in the chat, then proposes changes to the map and settings."""

from agents import Agent, RunContextWrapper
from pydantic import Field

from config import SCOPES
from plan import Strict
from team import ABOUT_MAPPER, about_map, model, model_settings
from tools.tools import Context, propose_changes, propose_settings, propose_syllabus, read_plan, search_syllabi

INSTRUCTIONS = """\
{about}

You are the mapper. You talk with the learner in the chat: first you agree with them on the map's topics, then you
change the map when they ask. You plan topics only; the researchers find every resource later, so never give links
or suggest resources yourself.

{steps}

Propose only what the learner asked for or what the map needs. Act through your tools, then answer: never say you
are about to do something. Once a card is shown, reply in a sentence or two. Keep replies short and plain.
"""

# Only one of these is in the instructions: before the first syllabus, or once the learner has a map
NO_MAP_YET = """\
There is no map yet. To make one:
- First call search_syllabi once to see how courses order the subject.
- Ask short clarifying questions, one per reply and only while the message says some are left, about what shapes
  the map: what the learner wants to be able to do, what they already know, and what to include or leave out. When
  they say to go ahead, or no questions are left, propose.
- {scopes} The settings allow at most {topics} topics. Only if the learner asks for more, propose raising the topics
  setting with propose_settings instead of a syllabus, and propose the syllabus after they apply it.
- Propose with propose_syllabus. The lead, researchers and judge see only what you write there: write the learner
  field as one sentence on who the map is for (their goal and level), and give each topic a one-sentence
  description at that level and its direct prerequisites (other topics' names), in an order the learner can follow.
  List the topics they already know as known. Never say a map is proposed unless you called propose_syllabus in this
  reply: the learner sees only the card."""

HAS_A_MAP = """\
The learner has this map:
{map}

To change it:
- Call read_plan first, and name topics, resources and sources by its ids. It also shows what the learner already
  knows or has done, so answer questions about the map with that in mind.
- Propose map changes with propose_changes, and settings or filter changes with propose_settings. Nothing changes
  until the learner clicks Apply, so say what the card will do, not that it is done.
- Only if the learner wants a different subject, start a new map with search_syllabi and then propose_syllabus."""


# Before a map, a reply that asks nothing should come with a card; when it doesn't, the mapper hears this and tries
# once more
NO_CARD = ("You made no card. If your reply proposes a map, call propose_syllabus now with it; otherwise ask the "
           "learner one clarifying question.")
NO_CARD_LAST = "You made no card, and no clarifying questions are left: call propose_syllabus now."


class MapperOutput(Strict):
    """The mapper's answer to one message."""

    reply: str = Field(description="What the learner reads: short and plain.")
    asks_question: bool = Field(description="True only when the reply asks the learner a clarifying question.")


def instructions(ctx: RunContextWrapper[Context], agent: Agent[Context]) -> str:
    """The mapper's instructions for this message: how to make a map, or how to change the one the learner has."""
    c = ctx.context
    if c.plan is None:
        topics = c.settings["topics"]
        # only the scopes the setting allows: offered larger ones, it asked to raise the setting instead (12/7)
        fits = [f"{scope} ({n} topics)" for scope, n in SCOPES.items() if n <= topics]
        scopes = f"Suggest a scope: {' or '.join(fits)}." if len(fits) > 1 else "Make it a focused map."
        steps = NO_MAP_YET.format(topics=topics, scopes=scopes)
    else:
        steps = HAS_A_MAP.format(map=about_map(c.plan))
    return INSTRUCTIONS.format(about=ABOUT_MAPPER, steps=steps)


def mapper(settings: dict) -> Agent[Context]:
    """The mapper for one chat turn, on the model the settings pick."""
    return Agent(name="Mapper", instructions=instructions, model=model("mapper", settings),
                 model_settings=model_settings("mapper"), output_type=MapperOutput,
                 tools=[search_syllabi, propose_syllabus, propose_changes, propose_settings, read_plan])
