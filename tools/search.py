"""Plain calls to the services research uses: Tavily, YouTube, MIT Learn, arXiv and Hugging Face Papers. No agents.

Every search returns Results in one shape, and every failure raises SearchError with a short reason the tools can
pass on to the agent and the Activity pane.
"""

import asyncio
import html
import re
import time
import xml.etree.ElementTree as ET
from dataclasses import dataclass
from urllib.parse import unquote, urlparse

import httpx

from config import GO_TO_SITES, LIMITS, TAVILY_API_KEY, TIMEOUTS, WIKIPEDIA_NOT_ARTICLES, YOUTUBE_API_KEY

YOUTUBE = "https://youtube.googleapis.com/youtube/v3"
ATOM = {"atom": "http://www.w3.org/2005/Atom"}
OWN_SEARCHES = ("youtube.com", "youtu.be", "learn.mit.edu")   # never taken from Tavily: their terms limit how we show them


@dataclass
class Result:
    """One search result: where it came from, what kind it is, and what an agent reads to choose it."""

    source_id: str     # a key of config.SOURCES
    type: str          # video, article, course or paper
    url: str
    title: str
    description: str


@dataclass
class Video:
    """What YouTube says about one video now."""

    usable: bool       # public, embeddable and not a short clip
    seconds: int
    title: str
    description: str


class SearchError(Exception):
    """A search that failed, with a short reason: rejected key, rate limit, daily limit, timed out, and so on."""

    def __init__(self, service: str, reason: str):
        super().__init__(f"{service}: {reason}")
        self.service = service
        self.reason = reason


def client() -> httpx.AsyncClient:
    """The HTTP client every call uses (tests replace it with one that answers from saved replies)."""
    return httpx.AsyncClient(timeout=TIMEOUTS["request_s"])


async def call(service: str, method: str, url: str, **kwargs) -> httpx.Response:
    """One request, with every way it can fail turned into a SearchError."""
    try:
        async with client() as http:
            response = await http.request(method, url, **kwargs)
    except httpx.TimeoutException:
        raise SearchError(service, "timed out") from None
    except httpx.HTTPError:
        raise SearchError(service, "unreachable") from None
    if response.status_code != 200:
        raise SearchError(service, failure(service, response))
    return response


def failure(service: str, response: httpx.Response) -> str:
    """The reason behind an HTTP error, from each service's documented codes."""
    status = response.status_code
    if service == "Tavily" and status == 401:
        return "rejected key"
    if service == "Tavily" and status == 432:
        return "monthly limit"
    if service == "Tavily" and status == 433:
        return "pay-as-you-go limit"
    if service == "YouTube" and status == 403 and "quotaExceeded" in response.text:
        return "daily limit"
    if service == "YouTube" and status == 403 and "rateLimitExceeded" in response.text:
        return "rate limit"
    if service == "YouTube" and status == 400:
        return "rejected key"
    if service == "YouTube" and status == 403:
        return "blocked"
    if status == 429:
        return "rate limit"
    if status >= 500:
        return "down"
    return f"failed (HTTP {status})"


def on_site(url: str, site: str) -> bool:
    """Whether a link is on this site or one of its subdomains (en.wikipedia.org is on wikipedia.org)."""
    host = urlparse(url).hostname or ""
    return host == site or host.endswith("." + site)


def source_of(url: str) -> str:
    """The go-to site a link is on, or "web" for any other site."""
    for site in GO_TO_SITES:
        if on_site(url, site):
            return site
    return "web"


async def tavily_search(query: str, sites: list[str] | None) -> tuple[list[Result], int]:
    """One basic Tavily search, over these sites or (with None) the open web, and the credits it used."""
    if not TAVILY_API_KEY:
        raise SearchError("Tavily", "no key")
    body = {"query": query, "search_depth": "basic", "max_results": LIMITS["tavily_max_results"],
            "include_usage": True}
    if sites is not None:
        body["include_domains"] = sites
    response = await call("Tavily", "POST", "https://api.tavily.com/search", json=body,
                          headers={"Authorization": f"Bearer {TAVILY_API_KEY}"})
    data = response.json()
    results = []
    for r in data.get("results", []):
        if any(on_site(r["url"], site) for site in OWN_SEARCHES):
            continue
        results.append(Result(source_of(r["url"]), "article", r["url"], r.get("title", ""), r.get("content", "")))
    return results, data.get("usage", {}).get("credits", 1)


async def tavily_usage() -> int:
    """Credits the Tavily account has used this month (free to ask; it can lag behind recent searches)."""
    if not TAVILY_API_KEY:
        raise SearchError("Tavily", "no key")
    response = await call("Tavily", "GET", "https://api.tavily.com/usage",
                          headers={"Authorization": f"Bearer {TAVILY_API_KEY}"})
    return response.json()["account"]["plan_usage"]


async def youtube_search(query: str) -> list[Result]:
    """One YouTube search for embeddable, safe videos; links are stored only as youtube.com/watch?v=<id>."""
    if not YOUTUBE_API_KEY:
        raise SearchError("YouTube", "no key")
    params = {"part": "snippet", "q": query, "type": "video", "maxResults": LIMITS["youtube_results"],
              "videoEmbeddable": "true", "safeSearch": "strict", "relevanceLanguage": "en", "key": YOUTUBE_API_KEY}
    response = await call("YouTube", "GET", f"{YOUTUBE}/search", params=params)
    results = []
    for item in response.json().get("items", []):
        video = item.get("id", {}).get("videoId")
        if video:
            snippet = item["snippet"]   # search.list escapes HTML in titles and descriptions; videos.list doesn't
            results.append(Result("youtube.com", "video", f"https://www.youtube.com/watch?v={video}",
                                  html.unescape(snippet["title"]), html.unescape(snippet["description"])))
    return results


async def youtube_check(video_ids: list[str]) -> dict[str, Video]:
    """What YouTube says now about each video, 50 per call (1 quota unit each). A video YouTube no longer has is
    missing from the answer.
    """
    if not YOUTUBE_API_KEY:
        raise SearchError("YouTube", "no key")
    videos = {}
    per_call = LIMITS["youtube_ids_per_check"]
    for start in range(0, len(video_ids), per_call):
        params = {"part": "snippet,status,contentDetails", "id": ",".join(video_ids[start:start + per_call]),
                  "key": YOUTUBE_API_KEY}
        response = await call("YouTube", "GET", f"{YOUTUBE}/videos", params=params)
        for item in response.json().get("items", []):
            length = seconds(item["contentDetails"].get("duration", ""))
            shown = item["status"]["privacyStatus"] == "public" and item["status"]["embeddable"]
            videos[item["id"]] = Video(usable=shown and length > LIMITS["min_video_s"], seconds=length,
                                       title=item["snippet"]["title"], description=item["snippet"]["description"])
    return videos


def seconds(duration: str) -> int:
    """An ISO 8601 duration such as PT15M51S, in seconds (0 if YouTube gives none, as for a live stream)."""
    parts = re.fullmatch(r"P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?", duration)
    if not parts:
        return 0
    days, hours, minutes, secs = (int(p or 0) for p in parts.groups())
    return ((days * 24 + hours) * 60 + minutes) * 60 + secs


async def mit_learn_search(query: str) -> list[Result]:
    """Free MIT Learn courses: only each course's title and its learn.mit.edu link, as MIT Learn's terms allow."""
    params = {"q": query, "resource_type": "course", "free": "true", "limit": LIMITS["course_results"]}
    response = await call("MIT Learn", "GET", "https://api.learn.mit.edu/api/v1/learning_resources_search/",
                          params=params)
    return [Result("learn.mit.edu", "course", r["learn_url"], r["title"], "")
            for r in response.json().get("results", []) if r.get("learn_url")]


arxiv_lock = asyncio.Lock()   # arXiv allows one request every 3 s, on one connection, for the whole app
arxiv_last = 0.0              # when the last arXiv request started
arxiv_waiting = 0             # requests waiting their turn


async def arxiv_search(query: str) -> list[Result]:
    """arXiv papers, linked to their abstract pages. Skipped (SearchError "busy") when so many requests are waiting
    that this one would wait more than 20 s.
    """
    global arxiv_last, arxiv_waiting
    if arxiv_waiting * LIMITS["arxiv_gap_s"] > LIMITS["arxiv_max_wait_s"]:
        raise SearchError("arXiv", "busy")
    words = " AND ".join(f"all:{w}" for w in re.findall(r"\w+", query))
    params = {"search_query": words, "max_results": LIMITS["paper_results"], "sortBy": "relevance"}
    arxiv_waiting += 1
    try:
        async with arxiv_lock:
            wait = arxiv_last + LIMITS["arxiv_gap_s"] - time.monotonic()
            if wait > 0:
                await asyncio.sleep(wait)
            arxiv_last = time.monotonic()
            response = await call("arXiv", "GET", "https://export.arxiv.org/api/query", params=params)
    finally:
        arxiv_waiting -= 1
    feed = ET.fromstring(response.text)
    return [Result("arxiv.org", "paper", entry.findtext("atom:id", "", ATOM).replace("http://", "https://"),
                   entry.findtext("atom:title", "", ATOM), entry.findtext("atom:summary", "", ATOM))
            for entry in feed.findall("atom:entry", ATOM)]


async def hf_papers_search(query: str) -> list[Result]:
    """Hugging Face Papers (AI subjects), linked to each paper's page on huggingface.co."""
    response = await call("Hugging Face", "GET", "https://huggingface.co/api/papers/search", params={"q": query})
    return [Result("huggingface.co", "paper", f"https://huggingface.co/papers/{item['paper']['id']}",
                   item["paper"]["title"], item["paper"].get("summary", ""))
            for item in response.json()[:LIMITS["paper_results"]]]


def is_article(url: str) -> bool:
    """Whether a Wikipedia link is an English article, not a User:, Talk:, info or other page, or another language."""
    parts = urlparse(url)
    if parts.hostname not in ("en.wikipedia.org", "wikipedia.org", "www.wikipedia.org"):
        return False
    if not parts.path.startswith("/wiki/") or parts.query:
        return False
    page = unquote(parts.path.removeprefix("/wiki/")).replace("_", " ")
    return page != "" and not page.startswith(WIKIPEDIA_NOT_ARTICLES)


def clean(results: list[Result]) -> list[Result]:
    """Results an agent can use: each URL once, none without a title or link, Wikipedia articles only and each one
    once, and every result's text trimmed for the agent.
    """
    out = []
    urls = set()
    articles = set()
    for r in results:
        title = " ".join(r.title.split())
        if not title or not r.url or r.url in urls:
            continue
        if r.source_id == "wikipedia.org":
            name = title.removesuffix(" - Wikipedia").casefold()   # redirects reach one article by other links
            if not is_article(r.url) or name in articles:
                continue
            articles.add(name)
        urls.add(r.url)
        text = " ".join(r.description.split())[:LIMITS["result_chars"]]
        out.append(Result(r.source_id, r.type, r.url, title, text))
    return out
