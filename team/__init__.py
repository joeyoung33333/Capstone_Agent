"""The four agents, one file each. They share how a model is made and what they are told about Mapper and the map."""

import asyncio
import logging
import os

# LiteLLM's model list as installed, not one it would download from GitHub at import: the same answers in tests and on
# Cloud Run, such as which models take sampling settings. Set before LiteLLM is first imported, just below.
os.environ["LITELLM_LOCAL_MODEL_COST_MAP"] = "True"

from agents import ModelSettings, set_tracing_disabled
from agents.extensions.models.litellm_model import LitellmModel

from config import MODEL_ARGS, MODELS, REASONING, TIMEOUTS, model_for
from plan import Plan

set_tracing_disabled(True)   # the SDK would send traces to OpenAI; the app runs on Vertex AI

# What every agent is told about the app and the team, so each knows where its work comes from and where it goes
ABOUT_MAPPER = """\
Mapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,
each linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,
plus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner
approves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers
search, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back
to the lead to be redone."""


def about_map(plan: Plan) -> str:
    """The map's subject, scope and learner, as an agent reads them in its instructions."""
    lines = [f"The map: {plan.name}, {plan.scope} scope, {len(plan.nodes)} topics.",
             f"The learner: {plan.brief.learner.rstrip('.')}."]
    if plan.brief.include:
        lines.append("They want included: " + "; ".join(plan.brief.include) + ".")
    if plan.brief.exclude:
        lines.append("They want left out: " + "; ".join(plan.brief.exclude) + ".")
    return "\n".join(lines)


def model_settings(role: str) -> ModelSettings:
    """The settings every call of this agent sends, its reasoning effort included."""
    return ModelSettings(extra_args={**MODEL_ARGS, "reasoning_effort": REASONING[role]})


class ResendingModel(LitellmModel):
    """A model whose call, unanswered after TIMEOUTS["model_call_s"], is sent once more, to the other model (Flash-Lite
    or Flash): a stall hits one model's requests for a while (12/7). The agent's own time limit bounds the second.
    """

    async def get_response(self, *args, **kwargs):
        try:   # asyncio.timeout, not wait_for: on Python 3.11, wait_for can swallow the agent's own limit
            async with asyncio.timeout(TIMEOUTS["model_call_s"]):
                return await super().get_response(*args, **kwargs)
        except TimeoutError:
            other = next(m for m in MODELS.values() if m != self.model)
            logging.warning("%s didn't answer in %s s: sending the call to %s",
                            self.model, TIMEOUTS["model_call_s"], other)
            return await LitellmModel(model=other, api_key="unused").get_response(*args, **kwargs)


def model(role: str, settings: dict) -> ResendingModel:
    """The Gemini model the settings pick for this agent, on Vertex AI (which signs in with the gcloud credentials)."""
    return ResendingModel(model=model_for(role, settings), api_key="unused")
