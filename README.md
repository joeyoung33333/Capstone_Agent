# Mapper

A learning-map agent for self-taught learners: you and an agent agree on a subject's topics, then agents find
resources and write a quiz for each topic.

**Deployed app** (sign in with your Columbia Google account):

- **Main:** https://capstone-agent-git-401765433529.northamerica-northeast1.run.app
- **Backup:** https://capstone-agent-git-llmb6vmaoa-nn.a.run.app

## Three tasks to try

The start screen offers two hobbies and two academic subjects. Each also has a finished map under **Examples** (top
right) that opens instantly. Any task works with any of them, or with your own subject.

| Subject | Category | Map | If the mapper asks, answer |
|---|---|---|---|
| Espresso | Hobby | 12 topics | "I just bought my first espresso machine and grinder and want to pull good shots and make milk drinks." |
| Hydroponics | Hobby | 12 topics | "I'm starting a home hydroponic garden to grow food, maybe scaling up to a small commercial operation." |
| Astrophysics | Academic | 18 topics | "I'm a college student with introductory physics and calculus and want a solid overview." |
| Machine learning | Academic | 18 topics | "I know Python and basic linear algebra and want a solid overview." |

### 1. Build a map (1 to 3 minutes)

1. Open the main link and sign in.
2. Under **What do you want to learn?**, click a subject, such as **Espresso** (the chat sends "I want to learn
   Espresso."), or type your own subject in the chat.
3. Answer the mapper with the table's answer, or say "Go ahead and propose the map."
4. On the **Syllabus** card, press **Approve**, then watch **Activity** on the right.

**You should see:** topics fill in on the graph, linked to their prerequisites, as their research finishes. In
Activity, **Agents** shows You, Mapper, Lead, three Researchers and Judge at work; **Run timeline** shows every model
and tool call, with the researchers in parallel (click a row for what was **Sent** and its **Return**); **Sources and
quotas** shows what each source found and the searches used. The header ends with "Done in N s", usually within two
minutes. Topics the judge flags are redone; any that still need work are named in the chat with **Research again**.

### 2. Learn a topic (about 2 minutes)

1. Use your map, or open **Examples** > **Machine Learning**.
2. In **Graph**, click a topic. Its pane has videos to **Watch**, articles to **Read**, a **Quiz**, **Prerequisites**,
   **Unlocks**, **I know this** and **Notes**.
3. Check a video; press **Take the quiz**, answer and press **Finish**; check the other videos; write a note; press
   **Hide** on a resource.
4. Press **I know this** on another topic.
5. Switch to **Table**, then in **Filters** (top right) turn off **Completed**. Reload the page.

**You should see:** the topic turn amber at the first check and green once its videos are checked and its quiz is
taken, with a ripple of dots across the map. The pane shows your best score and what's left ("Left: 2 videos and the
quiz"). The table shows each topic's progress, and the filter hides completed topics. After the reload, everything you
did is still there.

### 3. Change the map and save it (about 2 minutes)

1. Open **Examples** > **Espresso Fundamentals** (or use your own map with changes that fit it).
2. Ask "Remove the last topic and add one on iced espresso drinks." On the **Proposed changes** card, press **Apply**.
3. Ask "Switch to the light theme." On the **Proposed settings** card, press **Apply**. The same settings are under
   **Settings** (top right).
4. Press **Download**, then **New chat** (twice, to confirm), then **Upload** the downloaded file.

**You should see:** nothing change until **Apply**. Then the last topic is gone, the new one is researched on its own
with resources and a quiz (Activity runs again), and the page turns light. After **Upload**, the map is back with your
progress and notes.

**Tips:** **Settings** > **Testing mode** builds a 4-topic map in about 20 seconds without Tavily or YouTube (quizzes,
but few or no resources). If the day's YouTube searches run out, maps get fewer videos, as **Sources and quotas**
shows.

## Concepts used

Nine concepts from two groups.

| Concept | Group | Where it lives | What it does |
|---|---|---|---|
| Structured output | Tools and Harnesses | [team/mapper.py 58–62](team/mapper.py#L58-L62), [79–83](team/mapper.py#L79-L83); [team/researcher.py 49–70](team/researcher.py#L49-L70), [80–84](team/researcher.py#L80-L84); [team/judge.py 43–46](team/judge.py#L43-L46), [54–59](team/judge.py#L54-L59) | The mapper, researchers and judge return typed results (`output_type`): a reply, each topic's results and quiz, and a verdict. |
| Human-in-the-loop approval | Tools and Harnesses | [tools/tools.py 180–269](tools/tools.py#L180-L269); [static/app.js 303–347](static/app.js#L303-L347); [app.py 156–163](app.py#L156-L163); [plan.py 615–632](plan.py#L615-L632) | The mapper's tools only propose: each makes a card (a syllabus, changes or settings), and nothing changes until the learner presses Approve or Apply. |
| RunContext / State | Tools and Harnesses | [tools/tools.py 62–88](tools/tools.py#L62-L88) | One `Context` per job carries the plan, settings, budget, search results and cards to every tool through `RunContextWrapper`. |
| Hooks | Tools and Harnesses | [workflow/events.py 143–223](workflow/events.py#L143-L223); used in [workflow/build.py 180](workflow/build.py#L180), [213](workflow/build.py#L213), [253](workflow/build.py#L253) and [workflow/chat.py 159](workflow/chat.py#L159) | `TraceHooks` (`RunHooks`) turns each agent run, model call and tool call into a live Activity row. |
| Dynamic instructions | Tools and Harnesses | [team/mapper.py 65–76](team/mapper.py#L65-L76); [team/lead.py 28–30](team/lead.py#L28-L30); [team/researcher.py 73–77](team/researcher.py#L73-L77); [team/judge.py 49–51](team/judge.py#L49-L51) | Instructions are built per run: the mapper's depend on whether a map exists and on the Topics setting; the others include the map and its learner, and the researchers' the result and question counts. |
| Agent-as-tool-call | Multi-Agent | [team/lead.py 33–37](team/lead.py#L33-L37); [tools/tools.py 295–313](tools/tools.py#L295-L313); [workflow/build.py 197–204](workflow/build.py#L197-L204) | The lead's only tool, `research_topics`, runs the researcher agents, and the lead's run ends there. |
| Parallel fan-out | Multi-Agent | [workflow/build.py 197–238](workflow/build.py#L197-L238); [tools/tools.py 318–410](tools/tools.py#L318-L410) | Up to three researchers work at once, and each search tool searches all of a researcher's topics at once. |
| Generator/Critic | Multi-Agent | [workflow/build.py 127–158](workflow/build.py#L127-L158), [240–263](workflow/build.py#L240-L263); [team/judge.py 10–33](team/judge.py#L10-L33) | Researchers write resources and quizzes; the judge checks them against a five-rule rubric; flagged topics are redone and checked again. |
| Deep research | Multi-Agent | [workflow/build.py 106–337](workflow/build.py#L106-L337); [team/lead.py 10–25](team/lead.py#L10-L25); [team/researcher.py 11–39](team/researcher.py#L11-L39); [tools/tools.py 318–410](tools/tools.py#L318-L410) | The lead writes each topic's focus; researchers search the web, YouTube, MIT Learn, arXiv and Hugging Face Papers, keep the best results and write a quiz; the judge sends weak topics back; the results go into the map. |

### Partly implemented

- **Guardrails:** Python checks proposals and maps ([plan.py](plan.py) `check_changes`, `check_plan`) and returns the
  problems to the agent; the SDK's guardrails aren't used.
- **Model-as-a-judge with a rubric:** the judge above, used as the critic rather than to evaluate the agents.
- **Online evals:** the judge checks every production build, but its results aren't tracked over time.
- **Reranking:** researchers pick and order the best results by id, without a separate reranking step.
- **Memory across sessions:** a map's chat is saved in the browser and sent back to the mapper when the map is
  reopened ([static/app.js 37–42](static/app.js#L37-L42)); nothing carries across maps or to the server.

## Run locally

```bash
gcloud auth application-default login
# .env needs TAVILY_API_KEY and YOUTUBE_API_KEY
uv run app.py          # http://localhost:8000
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
- More agent concepts: context trimming and summarization, per-task reasoning effort, and guardrails.
- Offline evaluations: fixed subjects with checked topics and quiz answers, scored automatically after each prompt or
  model change, to keep results stable across models and tune the prompts toward the results we want.

### Features

- Saved maps across sessions, private or shared, tied to the Google sign-in, so the mapper can build on earlier maps.
- Sources the user adds: specific sites or YouTube channels to search.
- Show a build's cost in searches and credits on the syllabus card, before Approve.
