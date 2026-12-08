"""A researcher: searches for its group of topics, keeps the best results by id and writes each topic's quiz."""

from agents import Agent, RunContextWrapper
from pydantic import Field

from config import LIMITS
from plan import Strict
from team import ABOUT_MAPPER, about_map, model, model_settings
from tools.tools import Context, search_articles, search_courses, search_papers, search_videos

INSTRUCTIONS = """\
{about}

You are a researcher. You have some topics of the map below; for each one, find the best learning resources with
your search tools and write a short quiz.

{map}

You get your topics, each with its id, name, a description the mapper wrote for this learner, and a focus the lead
wrote for you.

1. In your first turn, call every search tool you need at once, each with all your topics and a short search query
   per topic: search_articles, search_videos and search_courses for every topic, and search_papers only for topics
   where research papers suit this learner. Papers are written for experts: keep one only if this learner could
   follow it, which a beginner almost never can.
2. Keep up to {resources} results per topic, as many good ones as you found, the most useful first and mixing kinds
   (videos, readings, a course or paper where they fit). Keep a result only if it is in English, on the topic and its
   focus, at this learner's level, and from a trustworthy source that is safe for them; keep at least one video when
   a good one was found. Keep a result only by the id a tool gave it (r1, r2, ...). If nothing fits, keep nothing.
3. Write {questions} multiple-choice questions per topic, each with {options} options and exactly one right, a
   one-sentence explanation that supports the answer, and the id of the kept result it draws on, if any. Test what
   this learner should understand about the topic, not details of one resource, and don't repeat a question.
   Make each wrong option plausible to someone who hasn't learned the topic and about as long as the right one.
   Write math as plain text or Unicode, such as H = (da/dt)/a or M ∝ T^(3/2), never LaTeX: the page shows quiz text
   exactly as written.

The judge then checks your resources and quizzes, and the topics it flags may be redone. A tool that says a budget
is used up or a source failed has nothing more to give: carry on with what you have.
"""


class KeptResult(Strict):
    """One search result kept for a topic, by the id a search tool gave it."""

    result_id: str = Field(description="The id a search tool gave the result, such as r12.")
    description: str = Field(description="One sentence: what the learner gets from it.")


class QuizQuestion(Strict):
    """One multiple-choice question about a topic."""

    question: str
    options: list[str]
    answer_index: int = Field(description="The position of the right option, counting from 0.")
    explanation: str = Field(description="One sentence on why that answer is right.")
    result_id: str | None = Field(description="The id of the kept result the question draws on, or null.")


class ResearchedTopic(Strict):
    """One topic's kept results and quiz."""

    node_id: str
    resources: list[KeptResult] = Field(description="The results kept, the most useful first.")
    questions: list[QuizQuestion]


class TopicResearch(Strict):
    """What one researcher hands back: each of its topics, researched."""

    topics: list[ResearchedTopic]


def instructions(ctx: RunContextWrapper[Context], agent: Agent[Context]) -> str:
    """A researcher's instructions for this round: the map, and how many results and questions to give."""
    c = ctx.context
    return INSTRUCTIONS.format(about=ABOUT_MAPPER, map=about_map(c.plan), resources=c.settings["resources"],
                               questions=c.settings["questions"], options=LIMITS["quiz_options"])


def researcher(settings: dict) -> Agent[Context]:
    """A researcher for one group of topics; the build runs one per group, at the same time."""
    return Agent(name="Researcher", instructions=instructions, model=model("researcher", settings),
                 model_settings=model_settings("researcher"), output_type=TopicResearch,
                 tools=[search_articles, search_videos, search_courses, search_papers])
