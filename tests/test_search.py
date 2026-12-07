"""Tests for tools/search.py, answered from replies saved in tests/responses/ (no network calls): real ones saved once,
except YouTube's, which are made up in its shape (its terms limit storing its data).
"""

import asyncio
import copy
import json
from pathlib import Path
from types import SimpleNamespace

import httpx
import pytest

from config import GO_TO_SITES
from plan import video_id
from tools import search
from tools.search import Result, SearchError, clean, seconds

SAVED = Path(__file__).parent / "responses"
YOUTUBE = json.loads((SAVED / "youtube.json").read_text())
HF_PAPERS = json.loads((SAVED / "hf_papers.json").read_text())


def saved_reply(request: httpx.Request) -> httpx.Response:
    """The saved reply for whichever service the request went to."""
    url = str(request.url)
    if "tavily.com/usage" in url:
        return httpx.Response(200, text=(SAVED / "tavily_usage.json").read_text())
    if "tavily.com" in url:
        return httpx.Response(200, text=(SAVED / "tavily.json").read_text())
    if "youtube" in url:
        return httpx.Response(200, json=YOUTUBE["videos" if "/videos" in url else "search"])
    if "learn.mit.edu" in url:
        return httpx.Response(200, text=(SAVED / "mit_learn.json").read_text())
    if "arxiv.org" in url:
        return httpx.Response(200, text=(SAVED / "arxiv.xml").read_text())
    return httpx.Response(200, json=HF_PAPERS)


def answer_with(monkeypatch, handler) -> list[httpx.Request]:
    """Answer every call with handler(request), with keys set; returns the list the requests are recorded in."""
    made = []

    def recording(request):
        made.append(request)
        return handler(request)

    monkeypatch.setattr(search, "client", lambda: httpx.AsyncClient(transport=httpx.MockTransport(recording)))
    monkeypatch.setattr(search, "TAVILY_API_KEY", "test-key")
    monkeypatch.setattr(search, "YOUTUBE_API_KEY", "test-key")
    return made


@pytest.fixture(autouse=True)
def fresh_arxiv_queue(monkeypatch):
    """Each test starts with arXiv idle, and a lock of its own (a lock belongs to one event loop)."""
    monkeypatch.setattr(search, "arxiv_lock", asyncio.Lock())
    monkeypatch.setattr(search, "arxiv_last", 0.0)
    monkeypatch.setattr(search, "arxiv_waiting", 0)


@pytest.fixture
def calls(monkeypatch) -> list[httpx.Request]:
    """Answer every call from the saved replies, and record the requests made."""
    return answer_with(monkeypatch, saved_reply)


def failing(monkeypatch, status: int, text: str = "{}"):
    """Make every call answer with this status and body."""
    answer_with(monkeypatch, lambda request: httpx.Response(status, text=text))


# ---- Tavily

def test_tavily_searches_the_sites_given(calls):
    results = asyncio.run(search.tavily_search("gradient descent", GO_TO_SITES))
    body = json.loads(calls[0].content)
    assert body["include_domains"] == GO_TO_SITES and body["search_depth"] == "basic" and body["max_results"] == 20
    assert calls[0].headers["Authorization"] == "Bearer test-key" and len(results) == 20
    assert {r.source_id for r in results} == {"wikipedia.org", "khanacademy.org", "ocw.mit.edu"}   # en., he., www. too
    assert all(r.type == "article" and r.title and r.description for r in results)


def test_tavily_on_the_open_web_sends_no_site_list_but_an_empty_list_is_sent(calls):
    asyncio.run(search.tavily_search("gradient descent", None))
    asyncio.run(search.tavily_search("gradient descent", []))
    assert "include_domains" not in json.loads(calls[0].content)
    assert json.loads(calls[1].content)["include_domains"] == []


def test_open_web_results_are_web_except_youtube_and_mit_learn_which_are_dropped(monkeypatch):
    found = [{"url": "https://example.com/a", "title": "A", "content": "a"},
             {"url": "https://www.youtube.com/watch?v=fakeVideo01&t=30s", "title": "B", "content": "b"},
             {"url": "https://youtu.be/fakeVideo01", "title": "B2", "content": "b"},
             {"url": "https://learn.mit.edu/courses/x", "title": "C", "content": "c"},
             {"url": "https://www.khanacademy.org/x", "title": "D", "content": "d"}]
    answer_with(monkeypatch, lambda request: httpx.Response(200, json={"results": found}))
    results = asyncio.run(search.tavily_search("x", None))
    assert [(r.title, r.source_id) for r in results] == [("A", "web"), ("D", "khanacademy.org")]


def test_tavily_usage_gives_the_credits_the_account_used_this_month(monkeypatch):
    usage = json.loads((SAVED / "tavily_usage.json").read_text())
    usage["key"]["usage"], usage["account"]["search_usage"], usage["account"]["plan_usage"] = 5, 6, 236
    made = answer_with(monkeypatch, lambda request: httpx.Response(200, json=usage))
    assert asyncio.run(search.tavily_usage()) == 236
    assert made[0].url == "https://api.tavily.com/usage" and made[0].headers["Authorization"] == "Bearer test-key"


# ---- YouTube

def test_youtube_results_are_stored_in_the_one_link_form_plan_reads(calls):
    results = asyncio.run(search.youtube_search("gradient descent"))
    assert len(results) == 10 and {(r.source_id, r.type) for r in results} == {("youtube.com", "video")}
    assert all(video_id(r.url) for r in results)
    params = calls[0].url.params
    assert (params["videoEmbeddable"], params["safeSearch"], params["type"]) == ("true", "strict", "video")


def test_youtube_search_titles_and_descriptions_are_unescaped(monkeypatch):
    item = {"id": {"videoId": "fakeVideo01"},
            "snippet": {"title": "Ohm&#39;s law &amp; you", "description": "V &gt; 0 &quot;always&quot;"}}
    answer_with(monkeypatch, lambda request: httpx.Response(200, json={"items": [item]}))
    found = asyncio.run(search.youtube_search("x"))[0]
    assert (found.title, found.description) == ("Ohm's law & you", 'V > 0 "always"')


def test_youtube_check_gives_each_videos_state_and_leaves_out_one_that_is_gone(calls):
    ids = [item["id"]["videoId"] for item in YOUTUBE["search"]["items"]] + ["aaaaaaaaaaa"]
    videos = asyncio.run(search.youtube_check(ids))
    assert len(videos) == 10 and "aaaaaaaaaaa" not in videos
    assert videos["fakeVideo01"].usable
    assert videos["fakeVideo01"].title.startswith("Gradient descent")


def test_youtube_check_asks_about_50_videos_per_call(calls):
    asyncio.run(search.youtube_check([f"video{n:06d}" for n in range(60)]))
    assert [len(c.url.params["id"].split(",")) for c in calls] == [50, 10]


@pytest.mark.parametrize("change", [{"privacyStatus": "private"}, {"embeddable": False}, {"duration": "PT1M"}])
def test_a_private_unembeddable_or_short_video_is_not_usable(monkeypatch, change):
    item = copy.deepcopy(YOUTUBE["videos"]["items"][0])
    if "duration" in change:
        item["contentDetails"].update(change)
    else:
        item["status"].update(change)
    answer_with(monkeypatch, lambda request: httpx.Response(200, json={"items": [item]}))
    assert not asyncio.run(search.youtube_check([item["id"]]))[item["id"]].usable


def test_a_video_just_over_a_minute_is_usable(monkeypatch):
    item = copy.deepcopy(YOUTUBE["videos"]["items"][0])
    item["contentDetails"]["duration"] = "PT1M1S"
    answer_with(monkeypatch, lambda request: httpx.Response(200, json={"items": [item]}))
    assert asyncio.run(search.youtube_check([item["id"]]))[item["id"]].usable


@pytest.mark.parametrize("duration, expected", [("PT20M33S", 1233), ("PT1H2M3S", 3723), ("PT45S", 45),
                                                ("P1DT1H", 90000), ("P0D", 0), ("", 0)])
def test_video_lengths_are_read_in_seconds(duration, expected):
    assert seconds(duration) == expected


# ---- MIT Learn, arXiv, Hugging Face

def test_mit_learn_gives_free_courses_as_a_title_and_link_only(calls):
    results = asyncio.run(search.mit_learn_search("gradient descent"))
    assert len(results) == 5 and all(r.url.startswith("https://learn.mit.edu/courses/") for r in results)
    assert {(r.source_id, r.type, r.description) for r in results} == {("learn.mit.edu", "course", "")}
    assert dict(calls[0].url.params) == {"q": "gradient descent", "resource_type": "course", "free": "true",
                                         "limit": "5"}


def test_arxiv_papers_link_to_their_abstract_pages(calls):
    results = asyncio.run(search.arxiv_search("gradient descent"))
    assert len(results) == 5 and results[0].url == "https://arxiv.org/abs/2306.16361v2"
    assert {(r.source_id, r.type) for r in results} == {("arxiv.org", "paper")}
    params = calls[0].url.params
    assert (params["search_query"], params["sortBy"], params["max_results"]) == ("all:gradient AND all:descent",
                                                                                 "relevance", "5")


def test_arxiv_waits_3_seconds_after_the_last_request(calls, monkeypatch):
    waits = []

    async def sleep(s):
        waits.append(s)

    monkeypatch.setattr(search, "asyncio", SimpleNamespace(sleep=sleep))
    monkeypatch.setattr(search, "time", SimpleNamespace(monotonic=lambda: 1000.0))
    monkeypatch.setattr(search, "arxiv_last", 999.0)          # the last request started 1 s ago
    asyncio.run(search.arxiv_search("gradient descent"))
    assert waits == [2.0]


def test_an_arxiv_request_that_would_wait_more_than_20_s_is_skipped(calls, monkeypatch):
    monkeypatch.setattr(search, "arxiv_waiting", 7)           # 7 requests ahead, 3 s apart: a 21 s wait
    with pytest.raises(SearchError, match="arXiv: busy"):
        asyncio.run(search.arxiv_search("x"))
    assert calls == []


def test_arxiv_requests_made_at_once_start_3_seconds_apart(monkeypatch):
    clock = [1000.0]
    starts = []

    async def sleep(s):
        clock[0] += s
        await asyncio.sleep(0)                                # let the other requests run meanwhile

    def reply(request):
        starts.append(clock[0])
        return saved_reply(request)

    answer_with(monkeypatch, reply)
    monkeypatch.setattr(search, "asyncio", SimpleNamespace(sleep=sleep))
    monkeypatch.setattr(search, "time", SimpleNamespace(monotonic=lambda: clock[0]))

    async def three():
        await asyncio.gather(*(search.arxiv_search(q) for q in ("a", "b", "c")))

    asyncio.run(three())
    assert starts == [1000.0, 1003.0, 1006.0]


def test_a_finished_or_failed_arxiv_request_leaves_the_queue(calls, monkeypatch):
    asyncio.run(search.arxiv_search("x"))
    assert search.arxiv_waiting == 0
    failing(monkeypatch, 503)
    with pytest.raises(SearchError, match="arXiv: down"):
        asyncio.run(search.arxiv_search("x"))
    assert search.arxiv_waiting == 0


def test_hugging_face_papers_link_to_their_pages_and_keep_the_first_five(monkeypatch):
    answer_with(monkeypatch, lambda request: httpx.Response(200, json=HF_PAPERS + HF_PAPERS[:2]))
    results = asyncio.run(search.hf_papers_search("retrieval augmented generation"))
    assert len(results) == 5 and results[0].url == "https://huggingface.co/papers/2005.11401"
    assert {(r.source_id, r.type) for r in results} == {("huggingface.co", "paper")}


# ---- failures become a short reason

@pytest.mark.parametrize("status, text, expected", [
    (401, "{}", "Tavily: rejected key"),
    (429, "{}", "Tavily: rate limit"),
    (432, "{}", "Tavily: monthly limit"),
    (433, "{}", "Tavily: pay-as-you-go limit"),
    (503, "<html>down</html>", "Tavily: down"),
])
def test_tavily_failures(monkeypatch, status, text, expected):
    failing(monkeypatch, status, text)
    with pytest.raises(SearchError, match=expected):
        asyncio.run(search.tavily_search("x", None))


@pytest.mark.parametrize("status, text, expected", [
    (403, '{"error": {"errors": [{"reason": "quotaExceeded"}]}}', "YouTube: daily limit"),
    (403, '{"error": {"errors": [{"reason": "rateLimitExceeded"}]}}', "YouTube: rate limit"),
    (400, '{"error": {"errors": [{"reason": "keyInvalid"}]}}', "YouTube: rejected key"),
    (403, "<html>Forbidden</html>", "YouTube: blocked"),
])
def test_youtube_failures(monkeypatch, status, text, expected):
    failing(monkeypatch, status, text)
    with pytest.raises(SearchError, match=expected):
        asyncio.run(search.youtube_search("x"))


def test_a_timeout_and_a_missing_key_are_reported(monkeypatch):
    def slow(request):
        raise httpx.ReadTimeout("slow")

    answer_with(monkeypatch, slow)
    with pytest.raises(SearchError, match="MIT Learn: timed out"):
        asyncio.run(search.mit_learn_search("x"))
    monkeypatch.setattr(search, "TAVILY_API_KEY", "")
    with pytest.raises(SearchError, match="Tavily: no key"):
        asyncio.run(search.tavily_search("x", None))


# ---- cleaning results before an agent reads them

def wiki(url: str, title: str) -> Result:
    return Result("wikipedia.org", "article", url, title, "text")


def test_clean_keeps_one_result_per_wikipedia_article_and_drops_talk_pages(calls):
    kept = clean(asyncio.run(search.tavily_search("gradient descent", GO_TO_SITES)))
    titles = [r.title.removesuffix(" - Wikipedia") for r in kept if r.source_id == "wikipedia.org"]
    assert len(titles) == len(set(titles))                                      # redirects to one article kept once
    assert not any("Talk" in r.url for r in kept)


def test_clean_keeps_articles_with_colons_and_drops_pages_that_are_not_articles():
    kept = clean([wiki("https://en.wikipedia.org/wiki/Cosmos:_A_Personal_Voyage", "Cosmos: A Personal Voyage"),
                  wiki("https://en.wikipedia.org/wiki/User:Someone", "User:Someone"),
                  wiki("https://en.wikipedia.org/wiki/Category:Optics", "Category:Optics"),
                  wiki("https://en.wikipedia.org/w/index.php?title=Optics&action=info", "Information for Optics"),
                  wiki("https://en.wikipedia.org/wiki/Optics?action=history", "Optics: Revision history"),
                  wiki("https://en.wikipedia.org/wiki/Optics", "Optics - Wikipedia"),
                  wiki("https://en.wikipedia.org/wiki/Optical_science", "Optics")])     # a redirect to Optics
    assert [r.title for r in kept] == ["Cosmos: A Personal Voyage", "Optics - Wikipedia"]


def test_clean_keeps_english_wikipedia_only():
    kept = clean([wiki("https://he.wikipedia.org/wiki/Optics", "Optics (Hebrew)"),
                  wiki("https://de.wikipedia.org/wiki/Diskussion:Optik", "Diskussion:Optik"),
                  wiki("https://en.wikipedia.org/wiki/WP:NPOV", "Wikipedia:Neutral point of view"),
                  wiki("https://en.wikipedia.org/wiki/Image:Lens.png", "File:Lens.png"),
                  wiki("https://en.wikipedia.org/wiki/", "Wikipedia, the free encyclopedia"),
                  wiki("https://wikipedia.org/wiki/Lens", "Lens"),
                  wiki("https://en.m.wikipedia.org/wiki/Prism", "Prism")])
    assert [r.title for r in kept] == ["Lens"]


def test_clean_drops_results_without_a_title_or_link_and_repeats_and_trims_text():
    long = Result("web", "article", "https://a.example/1", " A   title ", "word " * 400)
    kept = clean([long, long, Result("web", "article", "https://a.example/2", "  ", "text"),
                  Result("web", "article", "", "No link", "text")])
    assert len(kept) == 1 and kept[0].title == "A title" and len(kept[0].description) == 600


def test_clean_drops_a_link_a_plan_cant_hold():
    results = [Result("web", "article", "https://example.com/My File.pdf", "Spaced", ""),
               Result("web", "article", "ftp://example.com/notes", "Not the web", ""),
               Result("web", "article", "https://a.example/x\n", "Newline at its end", ""),
               Result("wikipedia.org", "article", "https://en.wikipedia.org/wiki/Crema", "Crema", "")]
    assert [r.title for r in clean(results)] == ["Crema"]
