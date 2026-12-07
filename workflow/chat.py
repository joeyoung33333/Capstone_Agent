"""One chat turn: the mapper answers one message, with the chat so far, and its cards and reply become events.

The browser keeps the chat and sends all of it with each message; nothing about it is kept here. Each reply goes
back with its cards described in words, which the browser keeps with it, so the mapper still knows a syllabus it
proposed before it is approved. Python tells the mapper the settings, the usage and, before a map exists, how many
questions are left; it retries a failed reply once, and adds a card lowering YouTube or Tavily when the build that
the mapper's cards would start won't fit what they have left. A turn that fails anyway says why in words the browser
keeps in the chat, with a card for more time when that ran out and can go higher.
"""

import asyncio
import json
import logging
import time
from dataclasses import replace
from typing import Literal

from agents import Agent, Runner
from agents.exceptions import MaxTurnsExceeded

from config import LIMITS, MODEL_ARGS, SETTINGS, TEMPERATURE, TIMEOUTS, clamp, model_for
from plan import Plan, Strict, apply_changes
from team.mapper import NO_CARD, NO_CARD_LAST, MapperOutput, mapper
from tools.budget import Keeper, usage
from tools.tools import Context
from workflow.events import Job, TraceHooks, why


class ChatMessage(Strict):
    """One message of the chat the browser keeps."""

    role: Literal["user", "mapper"]
    text: str
    asks_question: bool   # a mapper reply that asked a clarifying question; false for the user's messages
    cards: str            # a mapper reply's cards in words (describe_cards); "" for the rest


def count_question_rounds(history: list[ChatMessage]) -> int:
    """The clarifying questions the mapper has asked in this chat."""
    return sum(1 for m in history if m.role == "mapper" and m.asks_question)


def describe_cards(cards: list[dict]) -> str:
    """The mapper's cards in words, kept with its reply so later turns know what it proposed."""
    parts = []
    for card in cards:
        if card["kind"] == "syllabus":
            plan = card["plan"]
            names = {t["node_id"]: t["name"] for t in plan["nodes"]}
            topics = []
            for t in plan["nodes"]:
                after = ", ".join(names[p] for p in t["parent_ids"])
                topics.append(f"{t['name']} (after {after})" if after else t["name"])
            parts.append(f"A syllabus card: {plan['name']}, {plan['scope']} scope, for this learner: "
                         f"{plan['brief']['learner'].rstrip('.')}. Topics in order: {'; '.join(topics)}.")
        else:
            details = {key: value for key, value in card.items() if key != "kind"}
            parts.append(f"A {card['kind']} card: {json.dumps(details)}.")
    return " ".join(parts)


def turn_input(ctx: Context, message: str, history: list[ChatMessage], snapshot: dict) -> list[dict]:
    """The chat so far, then this message with the settings, the usage and, before a map exists, the questions left."""
    items = []
    for m in history:
        if m.role == "user":
            items.append({"role": "user", "content": m.text})
        elif m.cards:
            items.append({"role": "assistant", "content": f"{m.text}\n(Shown with this reply: {m.cards})"})
        else:
            items.append({"role": "assistant", "content": m.text})
    youtube = snapshot["youtube_today"]
    tavily = snapshot["tavily_month"]
    youtube_used = "unknown" if youtube is None else f"{youtube} of {ctx.settings['youtube_daily_stop']}"
    tavily_used = "unknown" if tavily is None else f"{tavily} of {LIMITS['tavily_monthly_credits']}"
    lines = ["Settings: " + ", ".join(f"{key}={value}" for key, value in ctx.settings.items()) + ".",
             f"Usage: YouTube searches today {youtube_used} (a build uses {LIMITS['youtube_searches_per_topic']} per "
             f"topic); Tavily credits this month {tavily_used} ({LIMITS['tavily_credits_per_topic']} per topic)."]
    if ctx.plan is None:
        left = max(0, ctx.settings["question_rounds"] - count_question_rounds(history))
        lines.append(f"Clarifying questions left: {left}." + (" Propose the syllabus now." if left == 0 else ""))
    lines.append("Learner: " + message)
    items.append({"role": "user", "content": "\n".join(lines)})
    return items


def topics_to_research(plan, cards: list[dict]) -> int:
    """How many topics the cards would send to research once approved or applied."""
    count = 0
    for card in cards:
        if card["kind"] == "syllabus":
            count += sum(1 for t in card["plan"]["nodes"] if not t["known"])   # Approve builds only these
        elif card["kind"] == "changes":
            count += len(apply_changes(plan, card["changes"])[1])
    return count


def near_limit_card(settings: dict, snapshot: dict, topics: int) -> dict | None:
    """A settings card lowering YouTube or Tavily when researching this many topics wouldn't fit what they have left
    today or this month; None when it fits or the usage couldn't be read.
    """
    changes = []
    notes = []
    if snapshot["youtube_today"] is not None:
        left = max(0, settings["youtube_daily_stop"] - snapshot["youtube_today"])
        needed = min(settings["youtube_searches"], topics * LIMITS["youtube_searches_per_topic"])
        if needed > left:
            changes.append({"setting": "youtube_searches", "value": left})
            notes.append(f"YouTube has {left} searches left today")
    if snapshot["tavily_month"] is not None:
        left = max(0, LIMITS["tavily_monthly_credits"] - snapshot["tavily_month"])
        needed = min(settings["tavily_credits"], topics * LIMITS["tavily_credits_per_topic"])
        if needed > left:
            changes.append({"setting": "tavily_credits", "value": left - left % SETTINGS["tavily_credits"].step})
            notes.append(f"Tavily has {left} credits left this month")
    if not changes:
        return None
    return {"kind": "settings", "settings": changes, "filters": [], "note": "; ".join(notes) + "."}


def more_time_card(settings: dict, limit_keys: list[str], note: str) -> dict | None:
    """A settings card raising each time limit that ran out to its most; None when none can go higher."""
    raised = [{"setting": k, "value": SETTINGS[k].max} for k in limit_keys if settings[k] < SETTINGS[k].max]
    return {"kind": "settings", "settings": raised, "filters": [], "note": note} if raised else None


def failed_turn(settings: dict, limit_key: str, failure: str, timed_out: bool) -> dict:
    """A turn the mapper couldn't answer, in words the page keeps in the chat the mapper reads (user 12/7), with a
    settings card giving it more time when its limit ran out and can go higher.
    """
    card = None
    if timed_out:
        card = more_time_card(settings, [limit_key], "A longer limit for each try at the mapper's reply.")
    return {"text": f"I couldn't answer that message ({failure}).", "card": card,
            "cards": describe_cards([card]) if card else ""}


async def run_turn(job: Job, message: str, history: list[ChatMessage], plan: Plan | None, settings: dict) -> None:
    """Answer one message (the route has checked the chat and the plan): the mapper's cards, then its reply, as
    events. If every try fails without making a card, it sends why (failed_turn), the job fails, and the chat offers
    Try again.
    """
    settings = clamp(settings)
    if any(m.role == "mapper" for m in history):   # after its first reply, fewer outline searches per message
        settings = {**settings, "outline_searches": min(settings["outline_searches"],
                                                        LIMITS["outline_searches_later"])}
    built_with = {"model": model_for("mapper", settings).split("/")[-1], "temperature": TEMPERATURE}
    ctx = Context(settings=settings, keeper=Keeper(settings), plan=plan)
    snapshot = await usage()
    items = turn_input(ctx, message, history, snapshot)
    limit_key = "mapper_s" if ctx.plan else "mapper_search_s"   # the first syllabus searches
    limit = settings[limit_key]
    hooks = TraceHooks(job)
    started = time.monotonic()

    async def run_mapper(agent: Agent[Context], input_items: list[dict]) -> MapperOutput:
        """One run of the mapper, within its limit and what is left of the message's total time."""
        left = TIMEOUTS["mapper_total_s"] - (time.monotonic() - started)
        result = await asyncio.wait_for(Runner.run(agent, input_items, context=ctx, hooks=hooks,
                                                   max_turns=LIMITS["turns"]["mapper"]), min(limit, left))
        return result.final_output

    base = mapper(settings)
    output = None
    timed_out = False
    for attempt in range(1 + min(settings["retries"], LIMITS["retries"]["mapper"])):
        seed = MODEL_ARGS["seed"] + attempt   # a retry gets another seed, so it isn't the same answer again
        extra_args = {**base.model_settings.extra_args, "seed": seed}
        tried = base.clone(model_settings=replace(base.model_settings, extra_args=extra_args))
        ctx.built_with = {**built_with, "seed": seed}   # what a syllabus from this try records
        try:
            output = await run_mapper(tried, items)
            break
        except MaxTurnsExceeded:   # out of turns: no retry
            failure = "it ran out of turns"
            timed_out = False
            hooks.end_open_rows(error=failure)
            break
        except Exception as e:   # a timeout, a Vertex error or an answer that doesn't fit
            failure = why(e)
            timed_out = isinstance(e, TimeoutError)
            hooks.end_open_rows(error=failure)
            if ctx.cards:   # a retry could repeat the card
                break
        finally:
            hooks.end_open_rows()   # rows a stopped try left open
    if output is None and not ctx.cards:
        job.emit("failed", failed_turn(settings, limit_key, failure, timed_out))
        raise RuntimeError(failure)   # the page says "The mapper couldn't answer (...)"
    if ctx.plan is None and not ctx.cards and not output.asks_question:
        # It sometimes says a map is proposed without calling propose_syllabus (12/6): one more go, told so
        questions_left = settings["question_rounds"] > count_question_rounds(history)
        nudge = NO_CARD if questions_left else NO_CARD_LAST
        nudged = items + [{"role": "assistant", "content": output.reply}, {"role": "user", "content": nudge}]
        try:
            output = await run_mapper(tried, nudged)
        except Exception as e:   # out of time or turns: the first reply stands
            logging.warning("job %s: the mapper's second go failed", job.id)
            hooks.end_open_rows(error=why(e))
        finally:
            hooks.end_open_rows()
    send_reply(job, ctx, snapshot, output)


def send_reply(job: Job, ctx: Context, snapshot: dict, output: MapperOutput | None) -> None:
    """The turn's cards, a card lowering YouTube or Tavily if their research wouldn't fit, then the reply, as events."""
    for card in ctx.cards:
        job.emit("card", card)
    if snapshot["tavily_month"] is not None:   # with the credits this turn's outline searches spent
        snapshot["tavily_month"] += ctx.keeper.used["tavily_credits"]
    card = near_limit_card(ctx.settings, snapshot, topics_to_research(ctx.plan, ctx.cards))
    if card:
        job.emit("card", card)
        ctx.cards.append(card)   # so the reply's cards in words include it
    text = "Here is what I have so far." if output is None else output.reply
    asks_question = output is not None and output.asks_question
    job.emit("reply", {"text": text, "asks_question": asks_question, "cards": describe_cards(ctx.cards)})
