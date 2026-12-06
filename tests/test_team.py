"""Tests for team/: each agent is built with its tools, its output and the model its settings pick, and reads the
map and the settings in its instructions. No model calls.
"""

import asyncio
from pathlib import Path

import pytest
from agents import RunContextWrapper

import config
from config import MODEL_ARGS, ROLES, clamp
from plan import parse_plan
from team.judge import Verdict, judge
from team.lead import lead
from team.mapper import MapperOutput, mapper
from team.researcher import TopicResearch, researcher
from tools.budget import Keeper
from tools.tools import Context

EXAMPLE = parse_plan((Path(__file__).parent.parent / "documentation" / "plan_example.json").read_text())
MAKERS = {"mapper": mapper, "lead": lead, "researcher": researcher, "judge": judge}


@pytest.mark.parametrize("role, tools, output", [
    ("mapper", ["search_syllabi", "propose_syllabus", "propose_changes", "propose_settings", "read_plan"],
     MapperOutput),
    ("lead", ["research_topics"], None),
    ("researcher", ["search_articles", "search_videos", "search_courses", "search_papers"], TopicResearch),
    ("judge", [], Verdict),
])
def test_each_agent_has_its_tools_output_and_its_own_reasoning(monkeypatch, role, tools, output):
    for effort, each in zip(("minimal", "low", "medium", "high"), ROLES):   # a different effort per role
        monkeypatch.setitem(config.REASONING, each, effort)
    agent = MAKERS[role](clamp({}))
    assert [t.name for t in agent.tools] == tools and agent.output_type is output
    assert agent.model_settings.extra_args == {**MODEL_ARGS, "reasoning_effort": config.REASONING[role]}
    assert agent.model.model == "vertex_ai/gemini-3.5-flash-lite"


@pytest.mark.parametrize("role", ROLES)
def test_each_agent_runs_on_the_model_its_own_setting_picks(role):
    others = {f"{other}_model": "flash" for other in ROLES if other != role}
    assert MAKERS[role](clamp({f"{role}_model": "flash"})).model.model == "vertex_ai/gemini-3.5-flash"
    assert MAKERS[role](clamp(others)).model.model == "vertex_ai/gemini-3.5-flash-lite"


def test_the_lead_must_call_research_topics_and_stops_there():
    agent = lead(clamp({}))
    assert agent.model_settings.tool_choice == "required"
    assert agent.tool_use_behavior == {"stop_at_tool_names": ["research_topics"]}


def prompt(role: str, settings: dict, plan=EXAMPLE) -> str:
    """An agent's instructions as the SDK builds them for a run, with the whitespace collapsed."""
    clamped = clamp(settings)
    ctx = Context(settings=clamped, keeper=Keeper(clamped), plan=plan)
    text = asyncio.run(MAKERS[role](clamped).get_system_prompt(RunContextWrapper(ctx)))
    return " ".join(text.split())


def test_every_agent_reads_what_mapper_is_and_the_maps_subject_and_learner():
    for role in ROLES:
        text = prompt(role, {})
        assert text.startswith("Mapper is an app") and "The map: Hydroponics, standard scope, 8 topics." in text
        assert "The learner: Someone new to hydroponics who wants to grow food at home" in text
        assert "They want included: home and small commercial growing." in text
    leave_out = EXAMPLE.model_copy(deep=True)
    leave_out.brief.exclude = ["aquaponics", "soil gardening"]
    assert "They want left out: aquaponics; soil gardening." in prompt("judge", {}, plan=leave_out)


def test_instructions_carry_the_settings():
    settings = {"topics": 18, "question_rounds": 2, "resources": 4, "questions": 3}
    no_map = prompt("mapper", settings, plan=None)
    assert "There is no map yet." in no_map and "Ask at most 2 short clarifying questions" in no_map
    assert "at most 18 topics" in no_map and "standard (18)" in no_map and "read_plan first" not in no_map
    has_map = prompt("mapper", settings)
    assert "The learner has this map:" in has_map and "read_plan first" in has_map and "Ask at most" not in has_map
    assert "Keep up to 4 results" in prompt("researcher", settings)
    assert "Write 3 multiple-choice questions per topic, each with 4 options" in prompt("researcher", settings)
