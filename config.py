"""Every number and list Mapper uses, in one place.

The settings a request may carry, each with a default and a range, plus the models, limits, timeouts and prices.
The server runs clamp() on every request's settings; the Settings menu shows the same ranges.
"""

import math
import os
from dataclasses import dataclass

from dotenv import load_dotenv

load_dotenv()  # local runs read .env; on Cloud Run the keys come from Secret Manager


@dataclass(frozen=True)
class Num:
    """A whole number with a default and a range; values snap to the step."""

    default: int
    min: int
    max: int
    step: int = 1


@dataclass(frozen=True)
class Choice:
    """One value from a fixed list."""

    default: object
    options: tuple


@dataclass(frozen=True)
class Flag:
    """On or off."""

    default: bool = False


# The models an agent can run on (Gemini on Vertex AI, through LiteLLM), and each agent's default
MODELS = {"flash-lite": "vertex_ai/gemini-3.5-flash-lite", "flash": "vertex_ai/gemini-3.5-flash"}
ROLES = ("mapper", "lead", "researcher", "judge")
DEFAULT_MODELS = {role: "flash-lite" for role in ROLES}
MODEL_ARGS = {"vertex_location": "global", "num_retries": 0, "seed": 7}   # every model call
# Each agent's reasoning effort (low, medium or high). At low (12/6), the mapper claimed changes it never proposed
# and the judge passed a planted wrong answer without reading.
REASONING = {"mapper": "medium", "lead": "low", "researcher": "low", "judge": "medium"}
TEMPERATURE = 1.0   # never sent, so every call uses Gemini's default: Flash-Lite takes no sampling settings and Google
                    # advises against lowering it on Gemini 3 (loops, weaker reasoning); plans record it in built_with

# The Scope preset: topics for each scope a syllabus may have (the browser's Scope menu sets the same counts)
SCOPES = {"focused": 12, "standard": 18, "overview": 24}

# The settings a request may carry, by Settings menu group. The browser applies Appearance and the Scope preset itself;
# the server keeps them so the mapper sees them and may propose them (user 12/7).
SETTINGS = {
    # Appearance
    "theme": Choice("onyx", ("onyx", "pearl")),
    "glass": Num(60, 0, 100, 10),   # % see-through; the default is mapper.css's --glass-user
    "celebrations": Flag(True),
    # Mode
    "testing": Flag(),
    # Map
    "scope": Choice("focused", tuple(SCOPES)),   # a preset: it sets topics and each source's calls per build
    "topics": Num(12, 4, 24),
    "question_rounds": Num(3, 0, 3),
    "resources": Num(6, 1, 6),
    "questions": Num(5, 3, 5),
    # Sources: calls per job, a build or a chat message (0 turns a source off), then a daily YouTube limit shared
    # across jobs
    "tavily_credits": Num(24, 0, 48, 2),
    "youtube_searches": Num(12, 0, 24),
    "mit_learn_calls": Num(12, 0, 24),
    "arxiv_calls": Num(12, 0, 24),
    "hugging_face_calls": Num(12, 0, 24),
    "outline_searches": Num(4, 0, 4),
    "youtube_daily_stop": Num(90, 0, 90, 5),
    # Agents
    "researchers": Num(3, 1, 3),
    "redo_rounds": Num(1, 0, 2),
    "retries": Num(1, 0, 1),
    "mapper_model": Choice(DEFAULT_MODELS["mapper"], tuple(MODELS)),
    "lead_model": Choice(DEFAULT_MODELS["lead"], tuple(MODELS)),
    "researcher_model": Choice(DEFAULT_MODELS["researcher"], tuple(MODELS)),
    "judge_model": Choice(DEFAULT_MODELS["judge"], tuple(MODELS)),
    # Time limits, in seconds
    "build_s": Num(240, 60, 240, 10),
    "mapper_s": Num(60, 10, 60, 5),
    "mapper_search_s": Num(90, 30, 120, 5),
    "lead_s": Num(45, 10, 60, 5),
    "researcher_s": Num(90, 30, 90, 5),
    "judge_s": Num(60, 15, 60, 5),
    "tool_s": Num(30, 10, 30, 5),
}

# Where research looks, as source_id: name: the go-to sites, then YouTube, MIT Learn, arXiv, Hugging Face Papers,
# and "web" (Tavily's open-web search, used only when the go-to sites find too little).
SOURCES = {
    "ocw.mit.edu": "MIT OpenCourseWare",
    "wikipedia.org": "Wikipedia",
    "khanacademy.org": "Khan Academy",
    "openstax.org": "OpenStax",
    "libretexts.org": "LibreTexts",
    "instructables.com": "Instructables",
    "youtube.com": "YouTube",
    "learn.mit.edu": "MIT Learn",
    "arxiv.org": "arXiv",
    "huggingface.co": "Hugging Face Papers",
    "web": "Web search",
}

# The go-to sites search_articles asks Tavily to search first
GO_TO_SITES = ["ocw.mit.edu", "wikipedia.org", "khanacademy.org", "openstax.org", "libretexts.org", "instructables.com"]

# The sites search_syllabi reads course outlines from (through Tavily), besides MIT Learn's courses
OUTLINE_SITES = ["ocw.mit.edu", "openstax.org", "libretexts.org", "khanacademy.org", "wikipedia.org"]

# What the Filters menu can switch off: topics by status, resources by type or by source (the mapper may propose these)
FILTERS = ("not_started", "in_progress", "completed", "video", "article", "course", "paper", *SOURCES)

# Wikipedia pages that aren't articles, by the start of their title; search results for them are dropped
WIKIPEDIA_NOT_ARTICLES = ("User:", "User talk:", "Talk:", "Wikipedia:", "Wikipedia talk:", "WP:", "Project:", "File:",
                          "File talk:", "Image:", "Template:", "Template talk:", "Help:", "Help talk:", "Category:",
                          "Category talk:", "Portal:", "Draft:", "Module:", "MediaWiki:", "Special:")

# Testing mode sets these (no Tavily or YouTube searches) and the menu locks them, with Scope
TESTING = {"topics": 4, "tavily_credits": 0, "youtube_searches": 0, "retries": 0, "redo_rounds": 0}

# Limits that are not settings
LIMITS = {
    "turns": {"mapper": 6, "lead": 1, "researcher": 6, "judge": 1},   # model calls per run; a researcher may search
                                                                   # one tool per turn (12/6), then answer
    "retries": {"mapper": 1, "lead": 1, "researcher": 0, "judge": 1},   # the retries setting can lower these
    "outline_searches_later": 1,       # per message after the mapper's first reply (it searches while asking, 12/6)
    "tavily_credits_per_topic": 2,     # basic searches only
    "few_articles": 3,                 # go-to sites finding fewer articles than this add an open-web search
    "tavily_max_results": 20,          # per search; 20 costs the same 1 credit as 10
    "youtube_searches_per_topic": 1,
    "videos_list_per_group": 1,        # one check of a researcher's group of videos, per 50 of them (1 unit each)
    "mit_learn_calls_per_topic": 1,
    "arxiv_calls_per_topic": 1,        # only for topics where papers fit
    "hugging_face_calls_per_topic": 1,  # only for AI subjects, besides arXiv
    "youtube_daily_quota": 100,        # search.list calls YouTube allows a day (its own bucket, apart from units)
    "tavily_monthly_credits": 1000,    # Tavily's free plan
    "redo_needs_s": 165,               # a redo starts only if this much is left: lead redo, researcher, judge recheck
    "arxiv_gap_s": 3,                  # one arXiv request every 3 s, for the whole app
    "arxiv_max_wait_s": 20,            # skip an arXiv request that would wait longer
    "plan_max_topics": 100,            # a hard cap on any plan, above the 24 a syllabus may have, for later additions
    "youtube_refresh_days": 30,        # YouTube's terms: refresh or delete stored data within 30 days
    "youtube_results": 10,             # videos to choose from per search
    "youtube_ids_per_check": 50,       # videos.list takes at most 50 ids per call
    "min_video_s": 60,                 # videos this short or shorter (clips, most Shorts) are dropped
    "course_results": 5,               # MIT Learn courses to choose from per search
    "paper_results": 5,                # papers to choose from per arXiv or Hugging Face search
    "result_chars": 600,               # each result's text is trimmed to this before an agent reads it
    "row_chars": 20000,                # an Activity row's input, output or error is cut to this for the page
    "quiz_options": 4,                 # choices per quiz question, one of them right
    "tavily_usage_cache_s": 120,       # Tavily's /usage allows 10 calls per 10 minutes, shared by every copy of the app
    "tavily_usage_reread_s": 60,       # sooner once this copy has spent credits since its last read
    "tavily_lag_s": 1800,              # credits Tavily's count still doesn't show this long after the last one was
                                       # spent were never charged (the search failed): they stop counting
}

TIMEOUTS = {
    "request_s": 10,           # each request to an outside service
    "model_call_s": 30,        # one model call; unanswered by then, it is sent once more, to the other model: Vertex
                               # sometimes takes 30 to 140 s to answer one while the other model answers in seconds
                               # (12/7: calls that answered took up to 23 s)
    "search_syllabi_s": 15,    # per call
    "research_topics_s": 100,  # all researchers together
    "mapper_total_s": 120,     # one message, retry included
    "lead_redo_s": 30,
    "judge_recheck_s": 45,
    "unwatched_s": 30,         # a job with no stream connected is stopped after this
    "job_kept_s": 600,         # a finished job stays this long, for a stream that reconnects late
}

# Dollars per 1M input and output tokens (Google's pricing page, 12/2)
PRICES = {"flash-lite": (0.30, 2.50), "flash": (1.50, 9.00)}

BUCKET = "ieor-e4570-agai-mapper"
COUNTS = "counts.json"                    # YouTube's daily count: this object in the bucket, or this file locally
YOUTUBE_DAY = "America/Los_Angeles"       # YouTube's daily quota resets at midnight Pacific
ON_CLOUD_RUN = "K_SERVICE" in os.environ   # Cloud Run sets K_SERVICE in every instance
# Who is signed in: IAP's signed header, for IAP on this Cloud Run service (Google's "Securing your app with signed
# headers", read 12/6)
IAP_AUDIENCE = "/projects/401765433529/locations/northamerica-northeast1/services/capstone-agent-git"
IAP_KEYS = "https://www.gstatic.com/iap/verify/public_key"
TAVILY_API_KEY = os.environ.get("TAVILY_API_KEY", "")
YOUTUBE_API_KEY = os.environ.get("YOUTUBE_API_KEY", "")


def clamp(settings: dict) -> dict:
    """The settings a request may use: every key, each value inside its range, Testing mode applied.

    Unknown keys are dropped, and a value that doesn't fit its setting at all falls back to the default.
    """
    out = {key: fit(rule, settings.get(key, rule.default)) for key, rule in SETTINGS.items()}
    if out["testing"]:
        out.update(TESTING)
    return out


def fit(rule: Num | Choice | Flag, value) -> object:
    """One value inside its rule: numbers snap to the step (halves round up, as in the browser) and stay in range."""
    if isinstance(rule, Flag):
        return value if isinstance(value, bool) else rule.default
    if isinstance(rule, Choice):
        return value if value in rule.options else rule.default
    if isinstance(value, bool):
        return rule.default
    try:
        number = float(value)
    except (TypeError, ValueError, OverflowError):
        return rule.default
    if not math.isfinite(number):
        return rule.default
    snapped = math.floor((number - rule.min) / rule.step + 0.5) * rule.step + rule.min
    return min(rule.max, max(rule.min, snapped))


def model_for(role: str, settings: dict) -> str:
    """The LiteLLM model id an agent runs on, from clamped settings."""
    return MODELS[settings[f"{role}_model"]]
