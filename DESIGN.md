## User Story
As a self-taught learner, I want a guided approach to learning new subjects so I can continue structured learning outside of university. I want a product that creates a dependency map of topics for technical subjects (astrophysics, machine learning) or hobbies (espresso, hydroponics), finds corresponding learning resources, reinforces my understanding through quizzes, and tracks my progress.

## Design
At a high level there are four agents (Mapper, Lead, Researcher, and Judge) and two agent workflows (Chat and Build). The first agent workflow is the "chat" clarification loop between the user and Mapper agent. The user prompts with what they would like to learn and what they know. The Mapper can ask follow-ups, research syllabi online, and propose a syllabus requiring human approval. Upon map approval, the "build" workflow starts, which performs a deep research parallel agent fan-out. The Lead agent takes the approved syllabus, writes a brief, and routes them to Researchers. Depending on the number of topics, up to 3 Researchers are spawned, each with access to web (Tavily search on Wikipedia and more), video (YouTube), course (MIT Learn), and research paper (arXiv and Hugging Face) search tools. The Researchers find relevant resources for their assigned topics and generate quizzes, providing structured outputs that are written to the map. Finally, the Judge receives aggregated resources and evaluates them based on a rubric for relevance, quality, and other factors. The Judge can flag topics, which routes them back to the Lead for a "redo", kicking off another build round. Once the build completes, the conversation is handed back to the user and "chat" loop.

Now the dependency map is complete. The user can access resources and quizzes through the dependency graph or table view. Progress for each topic is tracked. Since maps are stored in the browser as JSON, they can be easily updated, downloaded or uploaded.

Additionally, the user can modify an existing map, progress, settings, and filters manually or through the Mapper agent (requiring approval). Some modifications require research, like providing additional learning resources or adding a new topic; these re-trigger the "build" workflow. However, simple modifications like removing existing topics, changing filters, and updating settings are handled in the "chat" workflow. The Mapper also has access to the current state of the map, progress, settings, and API quotas, so it can helpfully suggest setting new limits on API usage when close to a limit. 

See the [README](README.md#agent-workflow) for the agent workflow diagram.

## Evaluation
To deliver on the user story, the agent workflow must reliably:
- Generate a correctly ordered dependency map
- Find quality learning resources
- Generate accurate quizzes

To generate a theoretical evaluation data set, I would categorize and evaluate by:
- Syllabus generation (Mapper): Evaluate against MIT OpenCourseWare syllabi and syllabi topic order. 
- Quiz generation (Researchers): Evaluated against MIT OpenCourseWare quiz questions and answers.
- Quiz validation (Judge): Provide correct and incorrect (modify existing tests) MIT OpenCourseWare quiz and answers to judge.
- Resource collection (Researchers): Generate silver dataset utilizing stronger models with online research to collect top K list of resources with human validation, then pass tests where agent list is contained in top K list.
- Resource validation (Judge): Similar to resource collection dataset, but Judge validates anything in top K list as passing and anything outside as failing.

Hobbies like espresso don't usually have a set curriculum, so I would generate a silver dataset of syllabi and quizzes utilizing a stronger model that performs online research, and validate using humans containing domain specific knowledge. 

## Token Cost
The model runs on Gemini 3.5 Flash-Lite by default (low to medium reasoning). Flash-Lite costs roughly $0.30 per 1M input tokens and $2.50 per 1M output tokens. Estimated costs vary by the number of topics, estimated runs below:

| Topic Count | Example | Model Calls | Tokens In / Out | Gemini Cost | Tavily Credits | Tavily Cost (if paid) | Total Cost |
|---|---|---|---|---|---|---|---|
|12|Espresso, Hydroponics|21|113k/17k|$0.08|15|$0.12|$0.20|
|18|Astrophysics, Machine Learning|25|130k/32k|$0.12|22|$0.18|$0.30|

## Metrics
When scaling for more users, I would track the following to help measure the impact of code changes, agent modifications, and user satisfaction:
- Costs: 
    - Dollars & tokens per map generation
    - API (Tavily, YouTube Search) Cost & Limits
- Run-time & Reliability:
    - Time-to-first-token for Chat Loop
    - Time from send to response for Chat Loop
    - Total time for Build Loop
    - Agent & tool timeouts, failures, and re-tries
- Agent Performance:
    - Number of Judge redo flags
    - Number of map modifications made by User
    - Apply vs. Dismiss ratio of Mapper suggestions

## Risks
From the start, I was unsure about the model's ability to generate a coherent dependency map that properly integrated the syllabus, topic dependencies, resources, and quizzes due to the following constraints: low-parameter models, low-effort levels, limited GCP budgets, API limits and Caps, five minute run-time constraints and non-determinism of models.

However, the end results have been strong. The application is able to generate a cohesive map with accurate dependencies, gather relevant resources and generate accurate quizzes. The following helped overcome the challenges:
- Clarification & Human-in-the-Loop: Clarification-approval rounds prior to starting research phase helped save potentially wasted GCP & API credits.
- Rubric Judge: The Judge validates resources and quiz quality (flagging non-English resources, irrelevant resources, and more). 
- Tuning & Dynamic Prompts: Tuning and dynamically updating prompts provided agents with updated context regarding the subject and syllabus; improving research & judgement for less powerful models. 
- Python & Structured Outputs: Don't rely on low-parameter models to trigger agents or workflows (frequently failed); Python handles deterministic behavior. Structured agent outputs also allowed for consistent updates to the JSON map and agent communication.

Resource quality remains a point of improvement, limited by the video API, which provides only titles and short descriptions, rather than video transcripts. A full transcript would provide valuable context to the agents when choosing videos and generating quizzes.
