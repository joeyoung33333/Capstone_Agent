# Mapper

An interactive agent for self-taught learners: you and an agent agree on a subject and the topics to explore, then
agents find resources and write a quiz for each topic. The topics form a dependency map that shows which to learn
before others.

**Deployed app** (sign in with your Columbia Google account):

- **Main:** https://capstone-agent-git-401765433529.northamerica-northeast1.run.app
- **Backup:** https://capstone-agent-git-llmb6vmaoa-nn.a.run.app

[main]: https://capstone-agent-git-401765433529.northamerica-northeast1.run.app

<a href="documentation/diagrams/mapper_app.png"><img src="documentation/diagrams/mapper_app.png"
  width="800" alt="Mapper: the chat, the Espresso map with progress, and Activity after a change"></a>

*The Espresso example after one change: green topics are completed, amber in progress, and Activity shows each
agent and call.*

## Three tasks to try

The start screen offers four starter prompts, two hobbies and two academic subjects. Each starts a chat in which the
mapper builds a new map with you from scratch, and each also has a finished map under **Examples** (top right) that
opens instantly. You can also build a custom map by typing any subject in the chat on the left.

| Category | Map size | Initial prompt: subject | Follow-up prompt: prior knowledge and context |
|---|---|---|---|
| Hobby | 12 topics | Espresso | "I just bought my first espresso machine and grinder and want to pull good shots and make milk drinks." |
| Hobby | 12 topics | Hydroponics | "I'm starting a home hydroponic garden to grow food, maybe scaling up to a small commercial operation." |
| Academic | 18 topics | Astrophysics | "I'm a college student with introductory physics and calculus and want a solid overview." |
| Academic | 18 topics | Machine learning | "I know Python and basic linear algebra and want a solid overview." |

### 1. Build a map (1 to 3 minutes)

1. Open the [main link][main] and sign in with your Columbia email.
2. Under **What do you want to learn?**, click a subject, such as **Espresso** (the chat sends "I want to learn
   Espresso."), or type your own subject in the chat to start a custom map.
3. Answer the mapper with the table's follow-up prompt, or say "Go ahead and propose the map."
4. On the **Syllabus** card, press **Approve**, then watch the agents work in the **Activity** panel on the right.

**You should see:** topics fill in on the graph, linked to their prerequisites, as their research finishes. In
Activity, **Agents** shows You, Mapper, Lead, three Researchers and Judge at work; **Run timeline** shows every model
and tool call, with the researchers in parallel (click a row for what was **Sent** and its **Return**); **Sources and
quotas** shows what each source found and the searches used. The header ends with "Done in N s", usually within two
minutes. Topics the judge flags as inadequate are redone; any that still need work are named in the chat with
**Research again**.

### 2. Learn a topic (about 2 minutes)

1. Use your map, or open **Examples** > **Machine Learning**.
2. In **Graph**, click a topic. Its pane has videos to **Watch**, articles to **Read**, a **Quiz**, **Prerequisites**,
   **Unlocks**, **I know this** and **Notes**.
3. Check a video; press **Take the quiz**, answer and press **Finish**; check the other videos; write a note; press
   **Hide** on a resource.
4. Press **I know this** on another topic.
5. Switch to **Table**, then in **Filters** (top left) turn off **Completed**. Reload the page.

**You should see:** the topic turn amber at the first check and green once its videos are checked and its quiz is
taken, with a ripple of dots across the map. The pane shows your best quiz score and what's left ("Left: 2 videos and
the quiz"). The table shows each topic's progress, and the filter hides completed topics. After the reload, everything
you did is still there.

### 3. Change the map and save it (about 2 minutes)

1. Open **Examples** > **Espresso Fundamentals** (or use your own map with changes that fit it).
2. Ask "Remove the last topic and add one on iced espresso drinks." On the **Proposed changes** card, press **Apply**.
3. Ask "Switch to the light theme." On the **Proposed settings** card, press **Apply**. The same settings are under
   **Settings** (top left) to change by hand. When a build would need more YouTube or Tavily searches than are
   left, the chat also offers a settings card that lowers them.
4. Press **Download**, then **New chat** (twice, to confirm), then **Upload** the downloaded file.

**You should see:** nothing change until **Apply**. Then the last topic is gone, the new one is researched on its own
with resources and a quiz (Activity runs again), and the page turns light. After **Upload**, the map is back with your
progress and notes.

**Tips:** **Settings** > **Testing mode** builds a 4-topic map in about 20 seconds without Tavily or YouTube (quizzes,
but few or no resources). If the day's YouTube searches run out, maps get fewer videos, as **Sources and quotas**
shows.

## Concepts used

Mapper is a new project, <ins>not a continuation</ins> of Project 1 or 2, so every concept below is new to it.
Nine concepts from two groups: $\color{#db2777}\textsf{Tools and Harnesses}$ and $\color{#8b5cf6}\textsf{Multi-Agent}$.

| Concept | Group | Where it lives | What it does |
|---|---|---|---|
| Structured output | $\color{#db2777}\textsf{Tools and Harnesses}$ | [team/mapper.py 58–62](team/mapper.py#L58-L62), [79–83](team/mapper.py#L79-L83); [team/researcher.py 49–70](team/researcher.py#L49-L70), [80–84](team/researcher.py#L80-L84); [team/judge.py 43–46](team/judge.py#L43-L46), [54–59](team/judge.py#L54-L59) | The mapper, researchers and judge return typed results (`output_type`): a reply, each topic's results and quiz, and a verdict. Python can then check each result and act on it (count questions left, write results into the map, redo flagged topics) instead of parsing free text. |
| Human-in-the-loop approval | $\color{#db2777}\textsf{Tools and Harnesses}$ | [tools/tools.py 180–269](tools/tools.py#L180-L269); [static/app.js 303–347](static/app.js#L303-L347); [app.py 156–163](app.py#L156-L163); [plan.py 615–632](plan.py#L615-L632) | A human approves the plan and every change to it. The mapper's tools only propose: each makes a card (a syllabus, changes or settings), and nothing changes until the learner presses Approve or Apply. |
| RunContext / State | $\color{#db2777}\textsf{Tools and Harnesses}$ | [tools/tools.py 62–88](tools/tools.py#L62-L88) | One `Context` per job carries the plan, settings, budget, search results and cards to every tool through `RunContextWrapper`. |
| Hooks | $\color{#db2777}\textsf{Tools and Harnesses}$ | [workflow/events.py 143–223](workflow/events.py#L143-L223); used in [workflow/build.py 180](workflow/build.py#L180), [213](workflow/build.py#L213), [253](workflow/build.py#L253) and [workflow/chat.py 159](workflow/chat.py#L159) | `TraceHooks` (`RunHooks`) turns each agent run, model call and tool call into a live Activity row. |
| Dynamic instructions | $\color{#db2777}\textsf{Tools and Harnesses}$ | Prompt text: [team/mapper.py 11–48](team/mapper.py#L11-L48), [team/lead.py 10–25](team/lead.py#L10-L25), [team/researcher.py 11–39](team/researcher.py#L11-L39), [team/judge.py 10–33](team/judge.py#L10-L33). Filled per run: [team/mapper.py 65–76](team/mapper.py#L65-L76), [team/lead.py 28–30](team/lead.py#L28-L30), [team/researcher.py 73–77](team/researcher.py#L73-L77), [team/judge.py 49–51](team/judge.py#L49-L51), with [team/\_\_init\_\_.py 29–37](team/__init__.py#L29-L37) (`about_map`) | Subjects and topics differ from run to run, so each prompt is a template filled in for the run: `about_map` adds the map's subject, scope, topic count and learner; the mapper's prompt also depends on whether a map exists yet and on the Topics setting, and the researchers' on the result and question counts. |
| Agent-as-tool-call | $\color{#8b5cf6}\textsf{Multi-Agent}$ | [team/lead.py 33–37](team/lead.py#L33-L37); [tools/tools.py 295–313](tools/tools.py#L295-L313); [workflow/build.py 197–204](workflow/build.py#L197-L204) | The lead's only tool, `research_topics`, runs the researcher agents, and the lead's run ends there. This keeps the lead to planning: it hands every topic and its focus to the researchers in one call, and they do the research. |
| Parallel fan-out | $\color{#8b5cf6}\textsf{Multi-Agent}$ | [workflow/build.py 197–238](workflow/build.py#L197-L238); [tools/tools.py 318–410](tools/tools.py#L318-L410) | Up to three researchers work at once, and each search tool searches all of a researcher's topics at once. As maps grow, each researcher focuses on a smaller group of topics, and the groups are researched at the same time rather than one after another. |
| Generator/Critic | $\color{#8b5cf6}\textsf{Multi-Agent}$ | [workflow/build.py 127–158](workflow/build.py#L127-L158), [240–263](workflow/build.py#L240-L263); [team/judge.py 10–33](team/judge.py#L10-L33) | Researchers write resources and quizzes; the judge checks them against a five-rule rubric; flagged topics are redone and checked again. This raises the quality of the results and keeps the map cohesive: resources must fit their topic, focus and the learner's level, and no question may repeat another. |
| Deep research | $\color{#8b5cf6}\textsf{Multi-Agent}$ | [workflow/build.py 106–337](workflow/build.py#L106-L337); [team/lead.py 10–25](team/lead.py#L10-L25); [team/researcher.py 11–39](team/researcher.py#L11-L39); [tools/tools.py 318–410](tools/tools.py#L318-L410) | The lead writes each topic's focus; researchers search the web, YouTube, MIT Learn, arXiv and Hugging Face Papers, keep the best results and write a quiz; the judge sends weak topics back; the results go into the map. |

### Partly implemented

- **Guardrails:** Python checks proposals and maps ([plan.py](plan.py) `check_changes`, `check_plan`) and returns the
  problems to the agent; the SDK's guardrails aren't used.
- **Model-as-a-judge with a rubric:** the judge above, used as the critic rather than to evaluate the agents.
- **Online evals:** the judge checks every production build, but its results aren't tracked over time.
- **Reranking:** researchers pick and order the best results by id, without a separate reranking step.
- **Memory across sessions:** a map's chat is saved in the browser and sent back to the mapper when the map is
  reopened ([static/app.js 37–43](static/app.js#L37-L43)); nothing carries across maps or to the server.

## How it works

### Agent workflow

You and the **mapper** agree on a syllabus in the chat; nothing changes until you press **Approve** or **Apply**.
Approving starts a build: the **lead** writes each topic's focus, up to three **researchers** search and write quizzes
at once, and the **judge** checks their work. Flagged topics are redone once if time allows. Many of the diagram's
limits are defaults you can change in **Settings**. ([Diagram source](documentation/agent_workflow.html))

<a href="documentation/diagrams/agent_workflow.png"><img src="documentation/diagrams/agent_workflow.png"
  width="800" alt="Agent workflow: the chat loop with the mapper, then the build loop"></a>

### Tools

All in [tools/tools.py](tools/tools.py).

| Tool | Agent | What it does | Source |
|---|---|---|---|
| `search_syllabi` | Mapper | Reads course outlines and courses to pick and order topics; keeps nothing | Tavily, MIT Learn |
| `propose_syllabus` | Mapper | Checks a new map and shows it on a card with **Approve** | Python only |
| `propose_changes` | Mapper | Checks changes to the map and shows them on a card with **Apply** | Python only |
| `propose_settings` | Mapper | Checks settings and filters and shows them on a card with **Apply** | Python only |
| `read_plan` | Mapper | Returns the current map, with the ids changes use | Python only |
| `research_topics` | Lead | Splits the topics into up to three groups and runs a researcher on each, at once | Python only |
| `search_articles` | Researcher | Articles from the go-to sites, and the open web if they find too few | Tavily |
| `search_videos` | Researcher | YouTube videos, keeping public, embeddable ones over a minute long | YouTube |
| `search_courses` | Researcher | Free MIT Learn courses | MIT Learn |
| `search_papers` | Researcher | arXiv papers for topics papers suit, and Hugging Face Papers for AI subjects | arXiv, Hugging Face |

### Data sources

| Category | Source | What it gives | Key | Free limit |
|---|---|---|---|---|
| Articles | Tavily search on MIT OpenCourseWare, Wikipedia, Khan Academy, OpenStax, LibreTexts and Instructables, then the open web | Articles, course outlines | Tavily | 1,000 credits a month, 1 per search |
| Videos | YouTube Data API v3 | Videos | YouTube | 100 searches a day |
| Courses | MIT Learn API | Free courses | None | — |
| Papers | arXiv API | Research papers | None | The app waits 3 s between requests |
| Papers | Hugging Face Papers API | AI research papers | None | — |

### Token cost

Measured from Vertex AI's own token counts (Cloud Monitoring), which matched the Agents SDK's total on the 12/8 run.
Every call ran on Gemini 3.5 Flash-Lite: $0.30 per million input tokens and $2.50 per million output, thinking
included ([Vertex AI pricing](https://cloud.google.com/vertex-ai/generative-ai/pricing)). We use Tavily's and
YouTube's free tiers; "if paying" uses Tavily's pay-as-you-go $0.008 a credit
([Tavily credits](https://docs.tavily.com/documentation/api-credits)). YouTube has no paid tier.

**Per task**

| Task | Model calls | Tokens in / out | Gemini | Tavily credits | Tavily if paying | Total if paying |
|---|---|---|---|---|---|---|
| 4 topics (introductory statistics, 12/8) | 12 | 57,831 / 6,245 | $0.03 | 6 | $0.05 | $0.08 |
| 12 topics (Espresso, Hydroponics: average) | 21 | 113,226 / 17,540 | $0.08 | ~15 | $0.12 | $0.20 |
| 18 topics (Astrophysics, Machine learning: average) | 24.5 | 130,010 / 32,265 | $0.12 | ~22 | $0.18 | $0.30 |

The 12- and 18-topic rows are the example builds of 12/7, including the chat, redo rounds, and a Research again in
Hydroponics and Astrophysics. Together they used 74 Tavily credits, split here by topic count. Cloud Run and Cloud
Storage are not included.

**Per agent** (the 4-topic run)

| Agent | Calls | Input tokens | Output tokens | Cost | Share |
|---|---|---|---|---|---|
| Mapper (2 messages) | 6 | 25,335 | 1,041 | $0.0102 | 31% |
| Lead | 1 | 558 | 275 | $0.0009 | 3% |
| Researchers (2 ran) | 4 | 27,370 | 4,118 | $0.0185 | 56% |
| Judge | 1 | 4,568 | 811 | $0.0034 | 10% |
| **Total** | 12 | 57,831 | 6,245 | $0.0330 | 100% |

**Per tool** (search tools; the other tools cost nothing themselves)

| Tool | Service | 4-topic run | 12-topic task (est.) | If paying (12 topics) |
|---|---|---|---|---|
| `search_syllabi` | Tavily, MIT Learn | 2 credits, 2 calls | ~2 credits, ~2 calls | $0.02 |
| `search_articles` | Tavily | 4 credits | 12–24 credits | $0.10–$0.19 |
| `search_videos` | YouTube | 4 searches | 12 searches | No paid tier |
| `search_courses` | MIT Learn | 4 calls | 12 calls | Free |
| `search_papers` | arXiv, Hugging Face | 0 | 0–12 each | Free |

Search quotas, not tokens, limit how many maps get full resources: YouTube's cover about seven 12-topic maps a day
(the app stops at 90 of 100 searches), and Tavily's 1,000 credits a month about 40 to 70.

### How the files depend on each other

Solid arrows point at the file being imported; an arrow at a folder's edge stands for the files named on it. The
dotted arrow is a call made at run time.

<a href="documentation/diagrams/file_dependencies.png"><img src="documentation/diagrams/file_dependencies.png"
  width="800" alt="The folders and which files import which"></a>

## Run locally

Needs Python 3.11+, uv, and gcloud signed in to a project with Vertex AI enabled.

```bash
gcloud auth application-default login
# .env needs TAVILY_API_KEY and YOUTUBE_API_KEY
uv run app.py          # http://localhost:8000
uv run pytest          # no API calls; the click checks need Chrome and are skipped without it
```

## Improvements

### Resource and quiz quality

Quality is limited today by model size and reasoning effort, token use, and API quotas (100 YouTube searches a day,
1,000 Tavily credits a month).

- Search wider: more results from more sources per topic, then rank them and keep the best few.
- Have an agent read each video's transcript and each article before keeping it, not just its title and snippet.
- Write quiz questions from those transcripts and readings, so they test what the learner watched or read.
- Shuffle quiz options in code: the right answer sits mostly at A or B and almost never at D, and the prompt didn't
  change that.

### Agents

- Stop the mapper from repeating its syllabus search on later messages.
- Try Gemini Flash instead of Flash-Lite, or more reasoning effort, for the researchers and judge where the budget
  allows.
- Dynamic reasoning effort: start each agent low and raise its effort when its run fails or the judge flags its work.
- Context summarization: summarize a long chat before sending it to the mapper, instead of the whole history.
- Guardrails: the SDK's input and output guardrails alongside Python's checks.
- Offline evaluations: fixed subjects with checked topics and quiz answers, scored automatically after each prompt or
  model change, to keep results stable across models and tune the prompts toward the results we want.
- Rubric: score whole maps on topic coverage and order, resource fit and quiz correctness, with a judge model, in
  those offline evaluations and over time.

### Features

- Saved maps across sessions, private or shared, tied to the Google sign-in, so the mapper can build on earlier maps.
- Sources the user adds: specific sites or YouTube channels to search.
- Show a build's cost in searches and credits on the syllabus card, before Approve.
- Inbox and background agents: builds that need longer than the 240-second limit (bigger maps, deeper research) run
  in the background, and their results arrive in an inbox.
