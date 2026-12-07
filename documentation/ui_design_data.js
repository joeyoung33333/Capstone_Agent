/* The UI design page's data, in the app's own formats (tests/test_ui_data.py checks it against plan.py and the server):
   plan: documentation/plan_example.json. chats: three chat turns recorded 12/6 in Testing mode, each with what the page
   sent and every event the server streamed back (the third asks for changes to the example plan). quota: GET /quota
   on Cloud Run, 12/6. apply: POST /apply's answer for the third turn's changes card on the example plan. build: rows
   in the server's format made by hand for the strip's Building demo (it shows a redo), and a real build of the example
   plan's six topics not marked known, recorded 12/7 with YouTube off (its plan before the build, the topics, and every
   event with the second it arrived), which the fake server replays. */
const RECORDED = {
 "plan": {
  "format_version": 1,
  "graph_id": "71bdacd7-a77d-4916-81cf-6e3a7faf908a",
  "name": "Hydroponics",
  "scope": "standard",
  "updated_at": "2026-12-05T20:30:00Z",
  "next_number": 26,
  "brief": {
   "learner": "Someone new to hydroponics who wants to grow food at home and maybe sell a little",
   "include": [
    "home and small commercial growing"
   ],
   "exclude": [],
   "pasted_topics": []
  },
  "built_with": {
   "model": "gemini-3.5-flash-lite",
   "temperature": 0,
   "seed": 7
  },
  "sources": [
   {
    "source_id": "ocw.mit.edu",
    "name": "MIT OpenCourseWare",
    "hidden": false,
    "status": "nothing_found",
    "detail": "0 kept",
    "updated_at": "2026-12-03T05:10:00Z"
   },
   {
    "source_id": "wikipedia.org",
    "name": "Wikipedia",
    "hidden": false,
    "status": "ok",
    "detail": "1 kept",
    "updated_at": "2026-12-03T05:10:00Z"
   },
   {
    "source_id": "instructables.com",
    "name": "Instructables",
    "hidden": false,
    "status": "ok",
    "detail": "1 kept",
    "updated_at": "2026-12-03T05:10:00Z"
   },
   {
    "source_id": "youtube.com",
    "name": "YouTube",
    "hidden": false,
    "status": "ok",
    "detail": "1 kept",
    "updated_at": "2026-12-04T20:47:27Z"
   },
   {
    "source_id": "web",
    "name": "Web search",
    "hidden": false,
    "status": "ok",
    "detail": "1 kept",
    "updated_at": "2026-12-03T05:10:00Z"
   }
  ],
  "nodes": [
   {
    "node_id": "n01",
    "name": "Introduction to Hydroponics",
    "description": "The history of soil-less growing, how it compares with soil, the parts of a system, and its trade-offs.",
    "parent_ids": [],
    "known": true,
    "resources": null,
    "questions": [],
    "best_score": null,
    "notes": ""
   },
   {
    "node_id": "n03",
    "name": "Water Chemistry",
    "description": "Source water quality, pH and buffering, EC and dissolved solids, and dissolved oxygen.",
    "parent_ids": [],
    "known": true,
    "resources": null,
    "questions": [],
    "best_score": null,
    "notes": ""
   },
   {
    "node_id": "n04",
    "name": "Plant Nutrition",
    "description": "Macro- and micronutrients, how roots take them up, and signs of deficiency or toxicity.",
    "parent_ids": [],
    "known": false,
    "resources": [
     {
      "resource_id": "n04-r19",
      "type": "article",
      "source_id": "wikipedia.org",
      "name": "Plant nutrition",
      "url": "https://en.wikipedia.org/wiki/Plant_nutrition",
      "description": "Overview of the essential nutrients.",
      "hidden": false,
      "done": true,
      "updated_at": "2026-12-03T05:10:00Z"
     }
    ],
    "questions": [],
    "best_score": null,
    "notes": ""
   },
   {
    "node_id": "n05",
    "name": "Hydroponic Growing Media",
    "description": "Physical properties of substrates, inorganic and organic media, and how to choose one.",
    "parent_ids": [
     "n01"
    ],
    "known": false,
    "resources": null,
    "questions": [],
    "best_score": null,
    "notes": ""
   },
   {
    "node_id": "n06",
    "name": "Nutrient Solution Management",
    "description": "Writing nutrient recipes, mixing and dosing, keeping pH and EC in range, and solution temperature.",
    "parent_ids": [
     "n03",
     "n04"
    ],
    "known": false,
    "resources": [
     {
      "resource_id": "n06-r20",
      "type": "article",
      "source_id": "web",
      "name": "Hydroponics Systems: Nutrient Solution Programs and Recipes",
      "url": "https://extension.psu.edu/hydroponics-systems-nutrient-solution-programs-and-recipes",
      "description": "University extension guide to recipes.",
      "hidden": false,
      "done": true,
      "updated_at": "2026-12-03T05:10:00Z"
     },
     {
      "resource_id": "n06-r21",
      "type": "article",
      "source_id": "instructables.com",
      "name": "How to Mix Hydroponic Liquid Nutrient Solution",
      "url": "https://www.instructables.com/How-to-Mix-Hydroponic-Liquid-Nutrient-Solution",
      "description": "Hands-on mixing steps.",
      "hidden": false,
      "done": false,
      "updated_at": "2026-12-03T05:10:00Z"
     },
     {
      "resource_id": "n06-r22",
      "type": "video",
      "source_id": "youtube.com",
      "name": "How To Mix Hydroponic Nutrients For Beginners",
      "url": "https://www.youtube.com/watch?v=kyM5xeI1Q6M",
      "description": "Beginner walk-through of mixing.",
      "hidden": false,
      "done": false,
      "updated_at": "2026-12-04T20:47:27Z"
     }
    ],
    "questions": [
     {
      "question_id": "n06-q23",
      "question": "What does a nutrient recipe mainly set?",
      "options": [
       "The target amount of each nutrient element",
       "The pump's flow rate",
       "The hours of light per day",
       "The spacing between plants"
      ],
      "answer_index": 0,
      "explanation": "A recipe lists a target concentration, usually in ppm, for each element.",
      "resource_id": "n06-r20"
     },
     {
      "question_id": "n06-q24",
      "question": "Why are the A and B concentrates added to the water separately?",
      "options": [
       "Mixed undiluted, some nutrients form solids plants can't use",
       "It keeps the solution cool",
       "Plants absorb part A first",
       "It lowers the EC reading"
      ],
      "answer_index": 0,
      "explanation": "Concentrated calcium can bind with sulfates and phosphates and settle out.",
      "resource_id": "n06-r21"
     },
     {
      "question_id": "n06-q25",
      "question": "Which two readings tell you whether a nutrient solution needs adjusting?",
      "options": [
       "pH and EC",
       "Plant height and leaf color",
       "Pump flow and tank size",
       "Air temperature and humidity"
      ],
      "answer_index": 0,
      "explanation": "pH affects nutrient uptake, and EC tracks the total dissolved nutrients.",
      "resource_id": null
     }
    ],
    "best_score": 0.67,
    "notes": "Buy a pH meter before starting this one."
   },
   {
    "node_id": "n08",
    "name": "Active Hydroponic Systems",
    "description": "Deep water culture, ebb and flow, drip irrigation, and pump and plumbing basics.",
    "parent_ids": [
     "n05"
    ],
    "known": false,
    "resources": null,
    "questions": [],
    "best_score": null,
    "notes": ""
   },
   {
    "node_id": "n10",
    "name": "Nutrient Film Technique",
    "description": "Channel design and slope, flow rate, root mat management, and recirculation.",
    "parent_ids": [
     "n06",
     "n08"
    ],
    "known": false,
    "resources": null,
    "questions": [],
    "best_score": null,
    "notes": ""
   },
   {
    "node_id": "n15",
    "name": "Commercial System Design",
    "description": "Facility layout, plumbing and manifolds, automation and sensors, and biosecurity.",
    "parent_ids": [
     "n10"
    ],
    "known": false,
    "resources": null,
    "questions": [],
    "best_score": null,
    "notes": ""
   }
  ]
 },
 "chats": [
  {
   "message": "I want to learn hydroponics.",
   "history": [],
   "plan": null,
   "events": [
    {
     "id": 1,
     "kind": "row",
     "data": {
      "row": 1,
      "d": 0,
      "kind": "agent",
      "id": "mapper",
      "label": "Mapper",
      "from": 0.5,
      "to": null,
      "detail": ""
     }
    },
    {
     "id": 2,
     "kind": "row",
     "data": {
      "row": 2,
      "d": 1,
      "kind": "tool",
      "id": "mapper",
      "label": "search_syllabi",
      "from": 4.1,
      "to": null,
      "detail": ""
     }
    },
    {
     "id": 3,
     "kind": "row",
     "data": {
      "row": 2,
      "d": 1,
      "kind": "tool",
      "id": "mapper",
      "label": "search_syllabi",
      "from": 4.1,
      "to": 4.3,
      "detail": ""
     }
    },
    {
     "id": 4,
     "kind": "row",
     "data": {
      "row": 1,
      "d": 0,
      "kind": "agent",
      "id": "mapper",
      "label": "Mapper",
      "from": 0.5,
      "to": 7.1,
      "detail": ""
     }
    },
    {
     "id": 5,
     "kind": "reply",
     "data": {
      "text": "Do you have any prior experience with gardening or growing plants?",
      "asks_question": true,
      "cards": ""
     }
    },
    {
     "id": 6,
     "kind": "end",
     "data": {
      "status": "done"
     }
    }
   ]
  },
  {
   "message": "A complete beginner growing herbs at home. Go ahead and propose.",
   "history": [
    {
     "role": "user",
     "text": "I want to learn hydroponics.",
     "asks_question": false,
     "cards": ""
    },
    {
     "role": "mapper",
     "text": "Do you have any prior experience with gardening or growing plants?",
     "asks_question": true,
     "cards": ""
    }
   ],
   "plan": null,
   "events": [
    {
     "id": 1,
     "kind": "row",
     "data": {
      "row": 1,
      "d": 0,
      "kind": "agent",
      "id": "mapper",
      "label": "Mapper",
      "from": 0.0,
      "to": null,
      "detail": ""
     }
    },
    {
     "id": 2,
     "kind": "row",
     "data": {
      "row": 2,
      "d": 1,
      "kind": "tool",
      "id": "mapper",
      "label": "search_syllabi",
      "from": 1.0,
      "to": null,
      "detail": ""
     }
    },
    {
     "id": 3,
     "kind": "row",
     "data": {
      "row": 2,
      "d": 1,
      "kind": "tool",
      "id": "mapper",
      "label": "search_syllabi",
      "from": 1.0,
      "to": 1.1,
      "detail": ""
     }
    },
    {
     "id": 4,
     "kind": "row",
     "data": {
      "row": 3,
      "d": 1,
      "kind": "tool",
      "id": "mapper",
      "label": "propose_syllabus",
      "from": 2.6,
      "to": null,
      "detail": ""
     }
    },
    {
     "id": 5,
     "kind": "row",
     "data": {
      "row": 3,
      "d": 1,
      "kind": "tool",
      "id": "mapper",
      "label": "propose_syllabus",
      "from": 2.6,
      "to": 2.6,
      "detail": ""
     }
    },
    {
     "id": 6,
     "kind": "row",
     "data": {
      "row": 1,
      "d": 0,
      "kind": "agent",
      "id": "mapper",
      "label": "Mapper",
      "from": 0.0,
      "to": 3.3,
      "detail": ""
     }
    },
    {
     "id": 7,
     "kind": "card",
     "data": {
      "kind": "syllabus",
      "plan": {
       "format_version": 1,
       "graph_id": "5fb7de0e-e683-497b-9096-0d9ce7084072",
       "name": "Hydroponics for Home Herb Growing",
       "scope": "focused",
       "updated_at": "2026-12-07T01:02:09Z",
       "next_number": 5,
       "brief": {
        "learner": "A complete beginner looking to grow herbs at home using hydroponics.",
        "include": [
         "herbs"
        ],
        "exclude": [],
        "pasted_topics": []
       },
       "built_with": {
        "model": "gemini-3.5-flash-lite",
        "temperature": 1.0,
        "seed": 7
       },
       "sources": [
        {
         "source_id": "ocw.mit.edu",
         "name": "MIT OpenCourseWare",
         "hidden": false,
         "status": "pending",
         "detail": "",
         "updated_at": "2026-12-07T01:02:09Z"
        },
        {
         "source_id": "wikipedia.org",
         "name": "Wikipedia",
         "hidden": false,
         "status": "pending",
         "detail": "",
         "updated_at": "2026-12-07T01:02:09Z"
        },
        {
         "source_id": "khanacademy.org",
         "name": "Khan Academy",
         "hidden": false,
         "status": "pending",
         "detail": "",
         "updated_at": "2026-12-07T01:02:09Z"
        },
        {
         "source_id": "openstax.org",
         "name": "OpenStax",
         "hidden": false,
         "status": "pending",
         "detail": "",
         "updated_at": "2026-12-07T01:02:09Z"
        },
        {
         "source_id": "libretexts.org",
         "name": "LibreTexts",
         "hidden": false,
         "status": "pending",
         "detail": "",
         "updated_at": "2026-12-07T01:02:09Z"
        },
        {
         "source_id": "instructables.com",
         "name": "Instructables",
         "hidden": false,
         "status": "pending",
         "detail": "",
         "updated_at": "2026-12-07T01:02:09Z"
        },
        {
         "source_id": "youtube.com",
         "name": "YouTube",
         "hidden": false,
         "status": "pending",
         "detail": "",
         "updated_at": "2026-12-07T01:02:09Z"
        },
        {
         "source_id": "learn.mit.edu",
         "name": "MIT Learn",
         "hidden": false,
         "status": "pending",
         "detail": "",
         "updated_at": "2026-12-07T01:02:09Z"
        },
        {
         "source_id": "arxiv.org",
         "name": "arXiv",
         "hidden": false,
         "status": "pending",
         "detail": "",
         "updated_at": "2026-12-07T01:02:09Z"
        },
        {
         "source_id": "huggingface.co",
         "name": "Hugging Face Papers",
         "hidden": false,
         "status": "pending",
         "detail": "",
         "updated_at": "2026-12-07T01:02:09Z"
        },
        {
         "source_id": "web",
         "name": "Web search",
         "hidden": false,
         "status": "pending",
         "detail": "",
         "updated_at": "2026-12-07T01:02:09Z"
        }
       ],
       "nodes": [
        {
         "node_id": "n01",
         "name": "Introduction to Hydroponics",
         "description": "Learn the fundamental concepts of growing plants without soil and the main types of systems.",
         "parent_ids": [],
         "known": false,
         "resources": null,
         "questions": [],
         "best_score": null,
         "notes": ""
        },
        {
         "node_id": "n02",
         "name": "Nutrient Solutions and Water Quality",
         "description": "Understand how to formulate and manage nutrient solutions essential for plant health.",
         "parent_ids": [
          "n01"
         ],
         "known": false,
         "resources": null,
         "questions": [],
         "best_score": null,
         "notes": ""
        },
        {
         "node_id": "n03",
         "name": "Hydroponic Systems for Beginners",
         "description": "Explore different system designs like DWC and Kratky method suitable for small spaces.",
         "parent_ids": [
          "n02"
         ],
         "known": false,
         "resources": null,
         "questions": [],
         "best_score": null,
         "notes": ""
        },
        {
         "node_id": "n04",
         "name": "Growing and Harvesting Herbs",
         "description": "Learn best practices for planting, lighting, monitoring, and harvesting fresh herbs at home.",
         "parent_ids": [
          "n03"
         ],
         "known": false,
         "resources": null,
         "questions": [],
         "best_score": null,
         "notes": ""
        }
       ]
      }
     }
    },
    {
     "id": 8,
     "kind": "reply",
     "data": {
      "text": "I have proposed a learning map for growing herbs at home with hydroponics. Please review and approve it.",
      "asks_question": false,
      "cards": "A syllabus card: Hydroponics for Home Herb Growing, focused scope, for this learner: A complete beginner looking to grow herbs at home using hydroponics. Topics in order: Introduction to Hydroponics; Nutrient Solutions and Water Quality (after Introduction to Hydroponics); Hydroponic Systems for Beginners (after Nutrient Solutions and Water Quality); Growing and Harvesting Herbs (after Hydroponic Systems for Beginners)."
     }
    },
    {
     "id": 9,
     "kind": "end",
     "data": {
      "status": "done"
     }
    }
   ]
  },
  {
   "message": "I already know Plant Nutrition. Add a topic on pest control after Nutrient Solution Management.",
   "history": [],
   "plan": "plan_example",
   "events": [
    {
     "id": 1,
     "kind": "row",
     "data": {
      "row": 1,
      "d": 0,
      "kind": "agent",
      "id": "mapper",
      "label": "Mapper",
      "from": 0.0,
      "to": null,
      "detail": ""
     }
    },
    {
     "id": 2,
     "kind": "row",
     "data": {
      "row": 2,
      "d": 1,
      "kind": "tool",
      "id": "mapper",
      "label": "read_plan",
      "from": 1.9,
      "to": null,
      "detail": ""
     }
    },
    {
     "id": 3,
     "kind": "row",
     "data": {
      "row": 2,
      "d": 1,
      "kind": "tool",
      "id": "mapper",
      "label": "read_plan",
      "from": 1.9,
      "to": 1.9,
      "detail": ""
     }
    },
    {
     "id": 4,
     "kind": "row",
     "data": {
      "row": 3,
      "d": 1,
      "kind": "tool",
      "id": "mapper",
      "label": "propose_changes",
      "from": 4.8,
      "to": null,
      "detail": ""
     }
    },
    {
     "id": 5,
     "kind": "row",
     "data": {
      "row": 3,
      "d": 1,
      "kind": "tool",
      "id": "mapper",
      "label": "propose_changes",
      "from": 4.8,
      "to": 4.8,
      "detail": ""
     }
    },
    {
     "id": 6,
     "kind": "row",
     "data": {
      "row": 1,
      "d": 0,
      "kind": "agent",
      "id": "mapper",
      "label": "Mapper",
      "from": 0.0,
      "to": 6.2,
      "detail": ""
     }
    },
    {
     "id": 7,
     "kind": "card",
     "data": {
      "kind": "changes",
      "changes": [
       {
        "op": "mark_known",
        "node_id": "n04",
        "known": true
       },
       {
        "op": "add_topic",
        "name": "Pest and Disease Management",
        "description": "Identifying common pests and diseases in indoor growing, preventive measures, organic and chemical controls, and integrated pest management (IPM).",
        "parent_ids": [
         "n06"
        ],
        "child_ids": [
         "n10"
        ]
       }
      ]
     }
    },
    {
     "id": 8,
     "kind": "reply",
     "data": {
      "text": "I've marked Plant Nutrition as known and added Pest and Disease Management after Nutrient Solution Management.",
      "asks_question": false,
      "cards": "A changes card: {\"changes\": [{\"op\": \"mark_known\", \"node_id\": \"n04\", \"known\": true}, {\"op\": \"add_topic\", \"name\": \"Pest and Disease Management\", \"description\": \"Identifying common pests and diseases in indoor growing, preventive measures, organic and chemical controls, and integrated pest management (IPM).\", \"parent_ids\": [\"n06\"], \"child_ids\": [\"n10\"]}]}."
     }
    },
    {
     "id": 9,
     "kind": "end",
     "data": {
      "status": "done"
     }
    }
   ]
  }
 ],
 "quota": {
  "tavily_month": 22,
  "tavily_monthly_credits": 1000,
  "youtube_today": 0
 },
 "build": {
  "rows": [
   {
    "row": 1,
    "d": 0,
    "kind": "agent",
    "id": "lead",
    "label": "Lead",
    "from": 0.0,
    "to": 58.2,
    "detail": ""
   },
   {
    "row": 2,
    "d": 1,
    "kind": "tool",
    "id": "lead",
    "label": "research_topics",
    "from": 3.5,
    "to": 58.0,
    "detail": ""
   },
   {
    "row": 3,
    "d": 2,
    "kind": "agent",
    "id": "r1",
    "label": "Researcher 1",
    "from": 3.6,
    "to": 30.0,
    "detail": ""
   },
   {
    "row": 4,
    "d": 3,
    "kind": "tool",
    "id": "r1",
    "label": "search_articles",
    "from": 4.5,
    "to": 7.6,
    "detail": ""
   },
   {
    "row": 5,
    "d": 3,
    "kind": "tool",
    "id": "r1",
    "label": "search_videos",
    "from": 4.5,
    "to": 6.3,
    "detail": ""
   },
   {
    "row": 6,
    "d": 2,
    "kind": "agent",
    "id": "r2",
    "label": "Researcher 2",
    "from": 3.6,
    "to": 45.0,
    "detail": ""
   },
   {
    "row": 7,
    "d": 3,
    "kind": "tool",
    "id": "r2",
    "label": "search_articles",
    "from": 4.6,
    "to": 7.9,
    "detail": ""
   },
   {
    "row": 8,
    "d": 3,
    "kind": "tool",
    "id": "r2",
    "label": "search_videos",
    "from": 4.6,
    "to": 6.4,
    "detail": ""
   },
   {
    "row": 9,
    "d": 2,
    "kind": "agent",
    "id": "r3",
    "label": "Researcher 3",
    "from": 3.6,
    "to": 56.0,
    "detail": ""
   },
   {
    "row": 10,
    "d": 3,
    "kind": "tool",
    "id": "r3",
    "label": "search_articles",
    "from": 4.7,
    "to": 10.1,
    "detail": ""
   },
   {
    "row": 11,
    "d": 3,
    "kind": "tool",
    "id": "r3",
    "label": "search_courses",
    "from": 4.7,
    "to": 5.6,
    "detail": ""
   },
   {
    "row": 12,
    "d": 0,
    "kind": "agent",
    "id": "judge",
    "label": "Judge",
    "from": 58.5,
    "to": 80.0,
    "detail": ""
   },
   {
    "row": 13,
    "d": 0,
    "kind": "agent",
    "id": "lead",
    "label": "Lead",
    "from": 80.5,
    "to": 105.2,
    "detail": ""
   },
   {
    "row": 14,
    "d": 1,
    "kind": "tool",
    "id": "lead",
    "label": "research_topics",
    "from": 83.5,
    "to": 105.0,
    "detail": ""
   },
   {
    "row": 15,
    "d": 2,
    "kind": "agent",
    "id": "r1",
    "label": "Researcher 1",
    "from": 83.6,
    "to": 104.5,
    "detail": ""
   },
   {
    "row": 16,
    "d": 3,
    "kind": "tool",
    "id": "r1",
    "label": "search_articles",
    "from": 84.5,
    "to": 87.0,
    "detail": ""
   },
   {
    "row": 17,
    "d": 0,
    "kind": "agent",
    "id": "judge",
    "label": "Judge",
    "from": 105.5,
    "to": 114.0,
    "detail": ""
   }
  ],
  "plan": {
   "format_version": 1,
   "graph_id": "71bdacd7-a77d-4916-81cf-6e3a7faf908a",
   "name": "Hydroponics",
   "scope": "standard",
   "updated_at": "2026-12-05T20:30:00Z",
   "next_number": 26,
   "brief": {
    "learner": "Someone new to hydroponics who wants to grow food at home and maybe sell a little",
    "include": [
     "home and small commercial growing"
    ],
    "exclude": [],
    "pasted_topics": []
   },
   "built_with": {
    "model": "gemini-3.5-flash-lite",
    "temperature": 0,
    "seed": 7
   },
   "sources": [
    {
     "source_id": "ocw.mit.edu",
     "name": "MIT OpenCourseWare",
     "hidden": false,
     "status": "pending",
     "detail": "",
     "updated_at": "2026-12-03T05:10:00Z"
    },
    {
     "source_id": "wikipedia.org",
     "name": "Wikipedia",
     "hidden": false,
     "status": "pending",
     "detail": "",
     "updated_at": "2026-12-03T05:10:00Z"
    },
    {
     "source_id": "instructables.com",
     "name": "Instructables",
     "hidden": false,
     "status": "pending",
     "detail": "",
     "updated_at": "2026-12-03T05:10:00Z"
    },
    {
     "source_id": "youtube.com",
     "name": "YouTube",
     "hidden": false,
     "status": "pending",
     "detail": "",
     "updated_at": "2026-12-04T20:47:27Z"
    },
    {
     "source_id": "web",
     "name": "Web search",
     "hidden": false,
     "status": "pending",
     "detail": "",
     "updated_at": "2026-12-03T05:10:00Z"
    }
   ],
   "nodes": [
    {
     "node_id": "n01",
     "name": "Introduction to Hydroponics",
     "description": "The history of soil-less growing, how it compares with soil, the parts of a system, and its trade-offs.",
     "parent_ids": [],
     "known": true,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": ""
    },
    {
     "node_id": "n03",
     "name": "Water Chemistry",
     "description": "Source water quality, pH and buffering, EC and dissolved solids, and dissolved oxygen.",
     "parent_ids": [],
     "known": true,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": ""
    },
    {
     "node_id": "n04",
     "name": "Plant Nutrition",
     "description": "Macro- and micronutrients, how roots take them up, and signs of deficiency or toxicity.",
     "parent_ids": [],
     "known": false,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": ""
    },
    {
     "node_id": "n05",
     "name": "Hydroponic Growing Media",
     "description": "Physical properties of substrates, inorganic and organic media, and how to choose one.",
     "parent_ids": [
      "n01"
     ],
     "known": false,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": ""
    },
    {
     "node_id": "n06",
     "name": "Nutrient Solution Management",
     "description": "Writing nutrient recipes, mixing and dosing, keeping pH and EC in range, and solution temperature.",
     "parent_ids": [
      "n03",
      "n04"
     ],
     "known": false,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": "Buy a pH meter before starting this one."
    },
    {
     "node_id": "n08",
     "name": "Active Hydroponic Systems",
     "description": "Deep water culture, ebb and flow, drip irrigation, and pump and plumbing basics.",
     "parent_ids": [
      "n05"
     ],
     "known": false,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": ""
    },
    {
     "node_id": "n10",
     "name": "Nutrient Film Technique",
     "description": "Channel design and slope, flow rate, root mat management, and recirculation.",
     "parent_ids": [
      "n06",
      "n08"
     ],
     "known": false,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": ""
    },
    {
     "node_id": "n15",
     "name": "Commercial System Design",
     "description": "Facility layout, plumbing and manifolds, automation and sensors, and biosecurity.",
     "parent_ids": [
      "n10"
     ],
     "known": false,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": ""
    }
   ]
  },
  "topic_ids": [
   "n04",
   "n05",
   "n06",
   "n08",
   "n10",
   "n15"
  ],
  "events": [
   {
    "kind": "row",
    "data": {
     "row": 1,
     "d": 0,
     "kind": "agent",
     "id": "lead",
     "label": "Lead",
     "from": 0.0,
     "to": null,
     "detail": ""
    },
    "at": 0.0
   },
   {
    "kind": "row",
    "data": {
     "row": 2,
     "d": 1,
     "kind": "tool",
     "id": "lead",
     "label": "research_topics",
     "from": 3.9,
     "to": null,
     "detail": ""
    },
    "at": 3.9
   },
   {
    "kind": "row",
    "data": {
     "row": 3,
     "d": 2,
     "kind": "agent",
     "id": "r1",
     "label": "Researcher 1",
     "from": 3.9,
     "to": null,
     "detail": ""
    },
    "at": 3.9
   },
   {
    "kind": "row",
    "data": {
     "row": 4,
     "d": 2,
     "kind": "agent",
     "id": "r2",
     "label": "Researcher 2",
     "from": 3.9,
     "to": null,
     "detail": ""
    },
    "at": 3.9
   },
   {
    "kind": "row",
    "data": {
     "row": 5,
     "d": 2,
     "kind": "agent",
     "id": "r3",
     "label": "Researcher 3",
     "from": 3.9,
     "to": null,
     "detail": ""
    },
    "at": 3.9
   },
   {
    "kind": "row",
    "data": {
     "row": 6,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_articles",
     "from": 5.5,
     "to": null,
     "detail": ""
    },
    "at": 5.5
   },
   {
    "kind": "row",
    "data": {
     "row": 7,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_videos",
     "from": 5.5,
     "to": null,
     "detail": ""
    },
    "at": 5.5
   },
   {
    "kind": "row",
    "data": {
     "row": 8,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_courses",
     "from": 5.5,
     "to": null,
     "detail": ""
    },
    "at": 5.5
   },
   {
    "kind": "row",
    "data": {
     "row": 9,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_papers",
     "from": 5.5,
     "to": null,
     "detail": ""
    },
    "at": 5.5
   },
   {
    "kind": "row",
    "data": {
     "row": 7,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_videos",
     "from": 5.5,
     "to": 5.5,
     "detail": ""
    },
    "at": 5.5
   },
   {
    "kind": "row",
    "data": {
     "row": 8,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_courses",
     "from": 5.5,
     "to": 5.8,
     "detail": ""
    },
    "at": 5.8
   },
   {
    "kind": "row",
    "data": {
     "row": 10,
     "d": 3,
     "kind": "tool",
     "id": "r3",
     "label": "search_articles",
     "from": 5.8,
     "to": null,
     "detail": ""
    },
    "at": 5.8
   },
   {
    "kind": "row",
    "data": {
     "row": 11,
     "d": 3,
     "kind": "tool",
     "id": "r3",
     "label": "search_videos",
     "from": 5.8,
     "to": null,
     "detail": ""
    },
    "at": 5.8
   },
   {
    "kind": "row",
    "data": {
     "row": 12,
     "d": 3,
     "kind": "tool",
     "id": "r3",
     "label": "search_courses",
     "from": 5.8,
     "to": null,
     "detail": ""
    },
    "at": 5.8
   },
   {
    "kind": "row",
    "data": {
     "row": 13,
     "d": 3,
     "kind": "tool",
     "id": "r3",
     "label": "search_papers",
     "from": 5.8,
     "to": null,
     "detail": ""
    },
    "at": 5.8
   },
   {
    "kind": "row",
    "data": {
     "row": 11,
     "d": 3,
     "kind": "tool",
     "id": "r3",
     "label": "search_videos",
     "from": 5.8,
     "to": 5.8,
     "detail": ""
    },
    "at": 5.8
   },
   {
    "kind": "row",
    "data": {
     "row": 12,
     "d": 3,
     "kind": "tool",
     "id": "r3",
     "label": "search_courses",
     "from": 5.8,
     "to": 6.0,
     "detail": ""
    },
    "at": 6.0
   },
   {
    "kind": "row",
    "data": {
     "row": 14,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_articles",
     "from": 6.0,
     "to": null,
     "detail": ""
    },
    "at": 6.0
   },
   {
    "kind": "row",
    "data": {
     "row": 15,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_videos",
     "from": 6.0,
     "to": null,
     "detail": ""
    },
    "at": 6.0
   },
   {
    "kind": "row",
    "data": {
     "row": 16,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_courses",
     "from": 6.0,
     "to": null,
     "detail": ""
    },
    "at": 6.0
   },
   {
    "kind": "row",
    "data": {
     "row": 15,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_videos",
     "from": 6.0,
     "to": 6.0,
     "detail": ""
    },
    "at": 6.0
   },
   {
    "kind": "row",
    "data": {
     "row": 16,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_courses",
     "from": 6.0,
     "to": 6.2,
     "detail": ""
    },
    "at": 6.2
   },
   {
    "kind": "row",
    "data": {
     "row": 6,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_articles",
     "from": 5.5,
     "to": 7.3,
     "detail": ""
    },
    "at": 7.3
   },
   {
    "kind": "row",
    "data": {
     "row": 14,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_articles",
     "from": 6.0,
     "to": 7.6,
     "detail": ""
    },
    "at": 7.6
   },
   {
    "kind": "row",
    "data": {
     "row": 10,
     "d": 3,
     "kind": "tool",
     "id": "r3",
     "label": "search_articles",
     "from": 5.8,
     "to": 8.8,
     "detail": ""
    },
    "at": 8.8
   },
   {
    "kind": "row",
    "data": {
     "row": 3,
     "d": 2,
     "kind": "agent",
     "id": "r1",
     "label": "Researcher 1",
     "from": 3.9,
     "to": 13.6,
     "detail": ""
    },
    "at": 13.6
   },
   {
    "kind": "plan",
    "data": {
     "plan": {
      "format_version": 1,
      "graph_id": "71bdacd7-a77d-4916-81cf-6e3a7faf908a",
      "name": "Hydroponics",
      "scope": "standard",
      "updated_at": "2026-12-07T05:33:32Z",
      "next_number": 42,
      "brief": {
       "learner": "Someone new to hydroponics who wants to grow food at home and maybe sell a little",
       "include": [
        "home and small commercial growing"
       ],
       "exclude": [],
       "pasted_topics": []
      },
      "built_with": {
       "model": "gemini-3.5-flash-lite",
       "temperature": 0,
       "seed": 7
      },
      "sources": [
       {
        "source_id": "ocw.mit.edu",
        "name": "MIT OpenCourseWare",
        "hidden": false,
        "status": "nothing_found",
        "detail": "0 kept",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "wikipedia.org",
        "name": "Wikipedia",
        "hidden": false,
        "status": "ok",
        "detail": "4 kept",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "instructables.com",
        "name": "Instructables",
        "hidden": false,
        "status": "nothing_found",
        "detail": "0 kept",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "youtube.com",
        "name": "YouTube",
        "hidden": false,
        "status": "off",
        "detail": "",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "web",
        "name": "Web search",
        "hidden": false,
        "status": "not_needed",
        "detail": "",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "libretexts.org",
        "name": "LibreTexts",
        "hidden": false,
        "status": "ok",
        "detail": "1 kept",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "openstax.org",
        "name": "OpenStax",
        "hidden": false,
        "status": "ok",
        "detail": "1 kept",
        "updated_at": "2026-12-07T05:33:32Z"
       }
      ],
      "nodes": [
       {
        "node_id": "n01",
        "name": "Introduction to Hydroponics",
        "description": "The history of soil-less growing, how it compares with soil, the parts of a system, and its trade-offs.",
        "parent_ids": [],
        "known": true,
        "resources": null,
        "questions": [],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n03",
        "name": "Water Chemistry",
        "description": "Source water quality, pH and buffering, EC and dissolved solids, and dissolved oxygen.",
        "parent_ids": [],
        "known": true,
        "resources": null,
        "questions": [],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n04",
        "name": "Plant Nutrition",
        "description": "Macro- and micronutrients, how roots take them up, and signs of deficiency or toxicity.",
        "parent_ids": [],
        "known": false,
        "resources": [
         {
          "resource_id": "n04-r26",
          "type": "article",
          "source_id": "libretexts.org",
          "name": "4.3.1: Essential Elements - Biology LibreTexts",
          "url": "https://bio.libretexts.org/Bookshelves/Botany/Botany_(Ha_Morrow_and_Algiers)/04%3A_Plant_Physiology_and_Regulation/4.03%3A_Nutrition_and_Soils/4.3.01%3A_Essential_Elements",
          "description": "Explains essential plant elements, macronutrients, and how deficiencies lead to chlorosis or necrosis.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n04-r27",
          "type": "article",
          "source_id": "openstax.org",
          "name": "31.1 Nutritional Requirements of Plants - Biology 2e | OpenStax",
          "url": "https://openstax.org/books/biology-2e/pages/31-1-nutritional-requirements-of-plants",
          "description": "Illustrates specific nutrient deficiency symptoms in edible crops, such as calcium deficiency causing blossom end rot.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n04-r28",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Plant nutrition",
          "url": "https://en.wikipedia.org/wiki/Plant_nutrition",
          "description": "Details macronutrient functions and visual signs like nitrogen and phosphorus deficiency.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         }
        ],
        "questions": [
         {
          "question_id": "n04-q29",
          "question": "Which of the following is considered a primary macronutrient essential for plant growth in hydroponics?",
          "options": [
           "Iron",
           "Nitrogen",
           "Zinc",
           "Boron"
          ],
          "answer_index": 1,
          "explanation": "Nitrogen is a primary macronutrient required in large amounts for vegetative growth and chlorophyll production.",
          "resource_id": "n04-r26"
         },
         {
          "question_id": "n04-q30",
          "question": "What is the term for the yellowing of plant leaves due to a lack of chlorophyll, often caused by nutrient deficiencies?",
          "options": [
           "Necrosis",
           "Chlorosis",
           "Blossom end rot",
           "Transpiration"
          ],
          "answer_index": 1,
          "explanation": "Chlorosis refers to the yellowing of leaves resulting from inadequate chlorophyll production often linked to mineral deficiencies.",
          "resource_id": "n04-r26"
         },
         {
          "question_id": "n04-q31",
          "question": "In tomato crops, what disorder is commonly caused by a calcium deficiency?",
          "options": [
           "Powdery mildew",
           "Blossom end rot",
           "Root rot",
           "Tip burn"
          ],
          "answer_index": 1,
          "explanation": "Inadequate calcium uptake leads to cellular breakdown at the distal end of tomato fruits, known as blossom end rot.",
          "resource_id": "n04-r27"
         },
         {
          "question_id": "n04-q32",
          "question": "Which symptom frequently accompanies a severe nitrogen deficiency in many plants?",
          "options": [
           "Stunted growth and yellowing of older leaves",
           "Excessive fruit splitting",
           "Dark green shiny leaves",
           "Rapid root elongation"
          ],
          "answer_index": 0,
          "explanation": "Nitrogen deficiency typically manifests as slow or stunted growth alongside chlorosis starting in older leaves.",
          "resource_id": "n04-r28"
         },
         {
          "question_id": "n04-q33",
          "question": "How do roots primarily take up mineral nutrients in a hydroponic system?",
          "options": [
           "As solid organic debris",
           "As dissolved ions in the nutrient solution",
           "Through airborne gas absorption",
           "By consuming beneficial soil microbes"
          ],
          "answer_index": 1,
          "explanation": "Roots absorb essential nutrients that are fully dissolved as ions within the water-based nutrient solution.",
          "resource_id": null
         }
        ],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n05",
        "name": "Hydroponic Growing Media",
        "description": "Physical properties of substrates, inorganic and organic media, and how to choose one.",
        "parent_ids": [
         "n01"
        ],
        "known": false,
        "resources": [
         {
          "resource_id": "n05-r34",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Nutrient film technique",
          "url": "https://en.wikipedia.org/wiki/Nutrient_film_technique",
          "description": "Discusses commercial greenhouse crops grown using inert media such as rockwool.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n05-r35",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "Outlines hydroponic growing without soil and the use of inert substrates like perlite, gravel, and coconut coir.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n05-r36",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Organic hydroponics",
          "url": "https://en.wikipedia.org/wiki/Organic_hydroponics",
          "description": "Explains the challenges of using organic fertilizers and substrates in soilless systems.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         }
        ],
        "questions": [
         {
          "question_id": "n05-q37",
          "question": "What is the primary purpose of growing media in hydroponics?",
          "options": [
           "To supply all organic carbon to the plant",
           "To mechanically support plant roots in the absence of soil",
           "To permanently sterilize the water supply",
           "To replace the need for a water pump"
          ],
          "answer_index": 1,
          "explanation": "Inert substrates provide physical anchorage and mechanical support for root systems when soil is not used.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q38",
          "question": "Which of the following is commonly used as an organic hydroponic growing medium derived from coconut husks?",
          "options": [
           "Perlite",
           "Rockwool",
           "Coconut coir",
           "Expanded clay pebbles"
          ],
          "answer_index": 2,
          "explanation": "Coconut coir is a popular organic substrate processed from coconut husks that offers excellent water and air retention.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q39",
          "question": "What is a key advantage of inert inorganic media like perlite or expanded clay in hydroponics?",
          "options": [
           "They decompose quickly to feed the plant",
           "They do not react chemically with the nutrient solution or alter pH drastically",
           "They eliminate the need for oxygen",
           "They weigh more than soil"
          ],
          "answer_index": 1,
          "explanation": "Inert media do not contribute or break down into unpredictable nutrients, giving growers precise control over the solution.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q40",
          "question": "Which medium is widely used in commercial horticulture due to its fibrous structure formed from melted basalt rock and chalk?",
          "options": [
           "Rockwool",
           "Gravel",
           "Vermiculite",
           "Sand"
          ],
          "answer_index": 0,
          "explanation": "Rockwool is a major commercial substrate manufactured by spinning molten rock into fine fibers that hold moisture well.",
          "resource_id": "n05-r34"
         },
         {
          "question_id": "n05-q41",
          "question": "Why can managing organic substrates and fertilizers be more complex in hydroponics compared to traditional soil?",
          "options": [
           "Organic matter breaks down differently without soil microbes, potentially inhibiting plant growth",
           "Plants cannot absorb water in organic media",
           "Organic substrates dissolve instantly in pure water",
           "Inorganic media are illegal for home growers"
          ],
          "answer_index": 0,
          "explanation": "Without a full soil microflora ecosystem, organic materials may not break down properly and can foul the hydroponic system.",
          "resource_id": "n05-r36"
         }
        ],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n06",
        "name": "Nutrient Solution Management",
        "description": "Writing nutrient recipes, mixing and dosing, keeping pH and EC in range, and solution temperature.",
        "parent_ids": [
         "n03",
         "n04"
        ],
        "known": false,
        "resources": null,
        "questions": [],
        "best_score": null,
        "notes": "Buy a pH meter before starting this one."
       },
       {
        "node_id": "n08",
        "name": "Active Hydroponic Systems",
        "description": "Deep water culture, ebb and flow, drip irrigation, and pump and plumbing basics.",
        "parent_ids": [
         "n05"
        ],
        "known": false,
        "resources": null,
        "questions": [],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n10",
        "name": "Nutrient Film Technique",
        "description": "Channel design and slope, flow rate, root mat management, and recirculation.",
        "parent_ids": [
         "n06",
         "n08"
        ],
        "known": false,
        "resources": null,
        "questions": [],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n15",
        "name": "Commercial System Design",
        "description": "Facility layout, plumbing and manifolds, automation and sensors, and biosecurity.",
        "parent_ids": [
         "n10"
        ],
        "known": false,
        "resources": null,
        "questions": [],
        "best_score": null,
        "notes": ""
       }
      ]
     },
     "written": [
      "n04",
      "n05"
     ]
    },
    "at": 13.6
   },
   {
    "kind": "row",
    "data": {
     "row": 9,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_papers",
     "from": 5.5,
     "to": 16.7,
     "detail": ""
    },
    "at": 16.7
   },
   {
    "kind": "row",
    "data": {
     "row": 13,
     "d": 3,
     "kind": "tool",
     "id": "r3",
     "label": "search_papers",
     "from": 5.8,
     "to": 21.6,
     "detail": ""
    },
    "at": 21.6
   },
   {
    "kind": "row",
    "data": {
     "row": 4,
     "d": 2,
     "kind": "agent",
     "id": "r2",
     "label": "Researcher 2",
     "from": 3.9,
     "to": 23.1,
     "detail": ""
    },
    "at": 23.1
   },
   {
    "kind": "plan",
    "data": {
     "plan": {
      "format_version": 1,
      "graph_id": "71bdacd7-a77d-4916-81cf-6e3a7faf908a",
      "name": "Hydroponics",
      "scope": "standard",
      "updated_at": "2026-12-07T05:33:42Z",
      "next_number": 60,
      "brief": {
       "learner": "Someone new to hydroponics who wants to grow food at home and maybe sell a little",
       "include": [
        "home and small commercial growing"
       ],
       "exclude": [],
       "pasted_topics": []
      },
      "built_with": {
       "model": "gemini-3.5-flash-lite",
       "temperature": 0,
       "seed": 7
      },
      "sources": [
       {
        "source_id": "ocw.mit.edu",
        "name": "MIT OpenCourseWare",
        "hidden": false,
        "status": "nothing_found",
        "detail": "0 kept",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "wikipedia.org",
        "name": "Wikipedia",
        "hidden": false,
        "status": "ok",
        "detail": "8 kept",
        "updated_at": "2026-12-07T05:33:42Z"
       },
       {
        "source_id": "instructables.com",
        "name": "Instructables",
        "hidden": false,
        "status": "ok",
        "detail": "4 kept",
        "updated_at": "2026-12-07T05:33:42Z"
       },
       {
        "source_id": "youtube.com",
        "name": "YouTube",
        "hidden": false,
        "status": "off",
        "detail": "",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "web",
        "name": "Web search",
        "hidden": false,
        "status": "not_needed",
        "detail": "",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "libretexts.org",
        "name": "LibreTexts",
        "hidden": false,
        "status": "ok",
        "detail": "1 kept",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "openstax.org",
        "name": "OpenStax",
        "hidden": false,
        "status": "ok",
        "detail": "1 kept",
        "updated_at": "2026-12-07T05:33:32Z"
       }
      ],
      "nodes": [
       {
        "node_id": "n01",
        "name": "Introduction to Hydroponics",
        "description": "The history of soil-less growing, how it compares with soil, the parts of a system, and its trade-offs.",
        "parent_ids": [],
        "known": true,
        "resources": null,
        "questions": [],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n03",
        "name": "Water Chemistry",
        "description": "Source water quality, pH and buffering, EC and dissolved solids, and dissolved oxygen.",
        "parent_ids": [],
        "known": true,
        "resources": null,
        "questions": [],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n04",
        "name": "Plant Nutrition",
        "description": "Macro- and micronutrients, how roots take them up, and signs of deficiency or toxicity.",
        "parent_ids": [],
        "known": false,
        "resources": [
         {
          "resource_id": "n04-r26",
          "type": "article",
          "source_id": "libretexts.org",
          "name": "4.3.1: Essential Elements - Biology LibreTexts",
          "url": "https://bio.libretexts.org/Bookshelves/Botany/Botany_(Ha_Morrow_and_Algiers)/04%3A_Plant_Physiology_and_Regulation/4.03%3A_Nutrition_and_Soils/4.3.01%3A_Essential_Elements",
          "description": "Explains essential plant elements, macronutrients, and how deficiencies lead to chlorosis or necrosis.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n04-r27",
          "type": "article",
          "source_id": "openstax.org",
          "name": "31.1 Nutritional Requirements of Plants - Biology 2e | OpenStax",
          "url": "https://openstax.org/books/biology-2e/pages/31-1-nutritional-requirements-of-plants",
          "description": "Illustrates specific nutrient deficiency symptoms in edible crops, such as calcium deficiency causing blossom end rot.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n04-r28",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Plant nutrition",
          "url": "https://en.wikipedia.org/wiki/Plant_nutrition",
          "description": "Details macronutrient functions and visual signs like nitrogen and phosphorus deficiency.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         }
        ],
        "questions": [
         {
          "question_id": "n04-q29",
          "question": "Which of the following is considered a primary macronutrient essential for plant growth in hydroponics?",
          "options": [
           "Iron",
           "Nitrogen",
           "Zinc",
           "Boron"
          ],
          "answer_index": 1,
          "explanation": "Nitrogen is a primary macronutrient required in large amounts for vegetative growth and chlorophyll production.",
          "resource_id": "n04-r26"
         },
         {
          "question_id": "n04-q30",
          "question": "What is the term for the yellowing of plant leaves due to a lack of chlorophyll, often caused by nutrient deficiencies?",
          "options": [
           "Necrosis",
           "Chlorosis",
           "Blossom end rot",
           "Transpiration"
          ],
          "answer_index": 1,
          "explanation": "Chlorosis refers to the yellowing of leaves resulting from inadequate chlorophyll production often linked to mineral deficiencies.",
          "resource_id": "n04-r26"
         },
         {
          "question_id": "n04-q31",
          "question": "In tomato crops, what disorder is commonly caused by a calcium deficiency?",
          "options": [
           "Powdery mildew",
           "Blossom end rot",
           "Root rot",
           "Tip burn"
          ],
          "answer_index": 1,
          "explanation": "Inadequate calcium uptake leads to cellular breakdown at the distal end of tomato fruits, known as blossom end rot.",
          "resource_id": "n04-r27"
         },
         {
          "question_id": "n04-q32",
          "question": "Which symptom frequently accompanies a severe nitrogen deficiency in many plants?",
          "options": [
           "Stunted growth and yellowing of older leaves",
           "Excessive fruit splitting",
           "Dark green shiny leaves",
           "Rapid root elongation"
          ],
          "answer_index": 0,
          "explanation": "Nitrogen deficiency typically manifests as slow or stunted growth alongside chlorosis starting in older leaves.",
          "resource_id": "n04-r28"
         },
         {
          "question_id": "n04-q33",
          "question": "How do roots primarily take up mineral nutrients in a hydroponic system?",
          "options": [
           "As solid organic debris",
           "As dissolved ions in the nutrient solution",
           "Through airborne gas absorption",
           "By consuming beneficial soil microbes"
          ],
          "answer_index": 1,
          "explanation": "Roots absorb essential nutrients that are fully dissolved as ions within the water-based nutrient solution.",
          "resource_id": null
         }
        ],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n05",
        "name": "Hydroponic Growing Media",
        "description": "Physical properties of substrates, inorganic and organic media, and how to choose one.",
        "parent_ids": [
         "n01"
        ],
        "known": false,
        "resources": [
         {
          "resource_id": "n05-r34",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Nutrient film technique",
          "url": "https://en.wikipedia.org/wiki/Nutrient_film_technique",
          "description": "Discusses commercial greenhouse crops grown using inert media such as rockwool.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n05-r35",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "Outlines hydroponic growing without soil and the use of inert substrates like perlite, gravel, and coconut coir.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n05-r36",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Organic hydroponics",
          "url": "https://en.wikipedia.org/wiki/Organic_hydroponics",
          "description": "Explains the challenges of using organic fertilizers and substrates in soilless systems.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         }
        ],
        "questions": [
         {
          "question_id": "n05-q37",
          "question": "What is the primary purpose of growing media in hydroponics?",
          "options": [
           "To supply all organic carbon to the plant",
           "To mechanically support plant roots in the absence of soil",
           "To permanently sterilize the water supply",
           "To replace the need for a water pump"
          ],
          "answer_index": 1,
          "explanation": "Inert substrates provide physical anchorage and mechanical support for root systems when soil is not used.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q38",
          "question": "Which of the following is commonly used as an organic hydroponic growing medium derived from coconut husks?",
          "options": [
           "Perlite",
           "Rockwool",
           "Coconut coir",
           "Expanded clay pebbles"
          ],
          "answer_index": 2,
          "explanation": "Coconut coir is a popular organic substrate processed from coconut husks that offers excellent water and air retention.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q39",
          "question": "What is a key advantage of inert inorganic media like perlite or expanded clay in hydroponics?",
          "options": [
           "They decompose quickly to feed the plant",
           "They do not react chemically with the nutrient solution or alter pH drastically",
           "They eliminate the need for oxygen",
           "They weigh more than soil"
          ],
          "answer_index": 1,
          "explanation": "Inert media do not contribute or break down into unpredictable nutrients, giving growers precise control over the solution.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q40",
          "question": "Which medium is widely used in commercial horticulture due to its fibrous structure formed from melted basalt rock and chalk?",
          "options": [
           "Rockwool",
           "Gravel",
           "Vermiculite",
           "Sand"
          ],
          "answer_index": 0,
          "explanation": "Rockwool is a major commercial substrate manufactured by spinning molten rock into fine fibers that hold moisture well.",
          "resource_id": "n05-r34"
         },
         {
          "question_id": "n05-q41",
          "question": "Why can managing organic substrates and fertilizers be more complex in hydroponics compared to traditional soil?",
          "options": [
           "Organic matter breaks down differently without soil microbes, potentially inhibiting plant growth",
           "Plants cannot absorb water in organic media",
           "Organic substrates dissolve instantly in pure water",
           "Inorganic media are illegal for home growers"
          ],
          "answer_index": 0,
          "explanation": "Without a full soil microflora ecosystem, organic materials may not break down properly and can foul the hydroponic system.",
          "resource_id": "n05-r36"
         }
        ],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n06",
        "name": "Nutrient Solution Management",
        "description": "Writing nutrient recipes, mixing and dosing, keeping pH and EC in range, and solution temperature.",
        "parent_ids": [
         "n03",
         "n04"
        ],
        "known": false,
        "resources": [
         {
          "resource_id": "n06-r42",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DIY Hydroponics - With Raspberry Pi",
          "url": "https://www.instructables.com/DIY-Hydroponics-With-Raspberry-Pi",
          "description": "Explains Electrical Conductivity (EC) as a measure of nutrient concentration and how to adjust it.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n06-r43",
          "type": "article",
          "source_id": "instructables.com",
          "name": "How to Mix Hydroponic Liquid Nutrient Solution",
          "url": "https://www.instructables.com/How-to-Mix-Hydroponic-Liquid-Nutrient-Solution",
          "description": "Provides step-by-step guidance on properly mixing and testing hydroponic liquid nutrient solutions.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n06-r44",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "Outlines routine maintenance of hydroponic solutions including periodic pH adjustment and refilling.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n06-r45",
          "type": "article",
          "source_id": "instructables.com",
          "name": "My Indoor DWC Hydroponics System : 10 Steps (with Pictures) - Instructables",
          "url": "https://www.instructables.com/My-Indoor-DWC-Hydroponics-System",
          "description": "Describes how nutrient levels and pH change over time as plants absorb elements from the reservoir.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         }
        ],
        "questions": [
         {
          "question_id": "n06-q46",
          "question": "What does Electrical Conductivity (EC) measure in a hydroponic nutrient solution?",
          "options": [
           "The total concentration of dissolved mineral ions in the water",
           "The exact temperature of the reservoir water",
           "The percentage of dissolved oxygen available for roots",
           "The turbidity or cloudiness of the solution"
          ],
          "answer_index": 0,
          "explanation": "EC measures the electrical current transported through water, which corresponds directly to the dissolved nutrient concentration.",
          "resource_id": "n06-r42"
         },
         {
          "question_id": "n06-q47",
          "question": "Why is regular pH monitoring essential for hydroponic nutrient solutions?",
          "options": [
           "To prevent the water from freezing in cold weather",
           "To ensure nutrient availability and prevent plant nutrient deficiencies",
           "To make the water change color for aesthetic purposes",
           "To eliminate the need for an EC meter entirely"
          ],
          "answer_index": 1,
          "explanation": "Proper pH ranges keep essential macro- and micronutrients chemically available for plant root absorption.",
          "resource_id": "n06-r44"
         },
         {
          "question_id": "n06-q48",
          "question": "What typically happens to the pH of a hydroponic nutrient solution as plants actively grow?",
          "options": [
           "It remains completely stable without any drift",
           "It fluctuates randomly regardless of plant uptake",
           "It tends to drift upwards as roots absorb nutrients",
           "It drops continuously to zero"
          ],
          "answer_index": 2,
          "explanation": "As plants absorb ions from the water, chemical changes cause the pH level to naturally rise over time.",
          "resource_id": "n06-r45"
         },
         {
          "question_id": "n06-q49",
          "question": "When preparing a liquid nutrient solution from concentrated formulas, what is best practice?",
          "options": [
           "Mix concentrated stock solutions directly together without water dilution",
           "Add concentrated nutrients directly to the water following proper mixing steps and test levels",
           "Never measure EC or pH after mixing",
           "Use untreated tap water without checking its initial properties"
          ],
          "answer_index": 1,
          "explanation": "Proper mixing and testing ensure your final solution has the right concentration and balanced chemistry for your crops.",
          "resource_id": "n06-r43"
         },
         {
          "question_id": "n06-q50",
          "question": "How do you correct an EC reading that is too low in your reservoir?",
          "options": [
           "Add plain distilled water until the reading increases",
           "Add more diluted nutrient solution or concentrated stock to raise the concentration",
           "Lower the solution temperature significantly",
           "Add pH UP solution"
          ],
          "answer_index": 1,
          "explanation": "Adding nutrient stock increases the concentration of dissolved minerals, thereby raising the EC measurement.",
          "resource_id": "n06-r42"
         }
        ],
        "best_score": null,
        "notes": "Buy a pH meter before starting this one."
       },
       {
        "node_id": "n08",
        "name": "Active Hydroponic Systems",
        "description": "Deep water culture, ebb and flow, drip irrigation, and pump and plumbing basics.",
        "parent_ids": [
         "n05"
        ],
        "known": false,
        "resources": [
         {
          "resource_id": "n08-r51",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "Explains ebb and flow (flood and drain) systems using pumps, timers, and an inert growing medium.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n08-r52",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DWC Hydroponics Growing System",
          "url": "https://www.instructables.com/DWC-Hydroponics-Growing-System",
          "description": "Guides through setting up a simple Deep Water Culture (DWC) 5-gallon bucket hydroponic system.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n08-r53",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Ebb and flow hydroponics",
          "url": "https://en.wikipedia.org/wiki/Ebb_and_flow_hydroponics",
          "description": "Describes how root oxygenation occurs during the drainage cycle of an ebb and flow system.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n08-r54",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Drip irrigation",
          "url": "https://en.wikipedia.org/wiki/Drip_irrigation",
          "description": "Outlines the components and operation of drip irrigation systems for delivering water directly to roots.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         }
        ],
        "questions": [
         {
          "question_id": "n08-q55",
          "question": "How do Deep Water Culture (DWC) systems supply oxygen to plant roots submerged in the reservoir?",
          "options": [
           "Through regular drainage cycles managed by a timer",
           "Using an air pump and airstone to continuously oxygenate the nutrient solution",
           "By relying entirely on stagnant water without any airflow",
           "Using top-mounted drip emitters exclusively"
          ],
          "answer_index": 1,
          "explanation": "DWC systems suspend plant roots directly in a nutrient solution that must be artificially aerated using an air pump and airstone.",
          "resource_id": "n08-r52"
         },
         {
          "question_id": "n08-q56",
          "question": "What is the primary mechanism of an ebb and flow (flood and drain) system?",
          "options": [
           "A pump intermittently floods the grow bed with nutrient solution before it drains back down",
           "Water continuously flows in a shallow, unbroken stream down a sloped pipe",
           "Plants hang in mid-air and are sprayed constantly with high-pressure misters",
           "Water is wicked upward using fabric ropes without any mechanical pumps"
          ],
          "answer_index": 0,
          "explanation": "Ebb and flow systems use a timer to periodically flood the root zone and then let the solution drain back into the reservoir.",
          "resource_id": "n08-r51"
         },
         {
          "question_id": "n08-q57",
          "question": "Why is root aeration critical during the 'ebb' phase of a flood and drain system?",
          "options": [
           "To dry out the roots completely and kill the plant",
           "To provide oxygen to the damp root surfaces after the water recedes",
           "To heat up the growing medium to high temperatures",
           "To prevent the water pump from overheating"
          ],
          "answer_index": 1,
          "explanation": "The high surface-to-mass ratio of the moisture film left on roots during the ebb phase facilitates essential re-oxygenation.",
          "resource_id": "n08-r53"
         },
         {
          "question_id": "n08-q58",
          "question": "What are the main components of a standard drip irrigation hydroponic setup?",
          "options": [
           "A network of valves, pipes, tubing, and emitters delivering water slowly to individual plants",
           "Large floating rafts moving on a conveyor belt",
           "Ultrasonic foggers enclosed in airtight chambers",
           "Sloped PVC channels without any tubing"
          ],
          "answer_index": 0,
          "explanation": "Drip systems distribute water and nutrients through a controlled network of plumbing, tubing, and targeted emitters.",
          "resource_id": "n08-r54"
         },
         {
          "question_id": "n08-q59",
          "question": "Which active hydroponic system type is particularly popular for small-scale home growers using 5-gallon buckets?",
          "options": [
           "Nutrient Film Technique (NFT)",
           "Deep Water Culture (DWC)",
           "Large-scale commercial canal systems",
           "High-pressure aeroponic towers"
          ],
          "answer_index": 1,
          "explanation": "DWC systems built in 5-gallon buckets are widely popular for home growers due to their simplicity and ease of maintenance.",
          "resource_id": "n08-r52"
         }
        ],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n10",
        "name": "Nutrient Film Technique",
        "description": "Channel design and slope, flow rate, root mat management, and recirculation.",
        "parent_ids": [
         "n06",
         "n08"
        ],
        "known": false,
        "resources": null,
        "questions": [],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n15",
        "name": "Commercial System Design",
        "description": "Facility layout, plumbing and manifolds, automation and sensors, and biosecurity.",
        "parent_ids": [
         "n10"
        ],
        "known": false,
        "resources": null,
        "questions": [],
        "best_score": null,
        "notes": ""
       }
      ]
     },
     "written": [
      "n06",
      "n08"
     ]
    },
    "at": 23.1
   },
   {
    "kind": "row",
    "data": {
     "row": 5,
     "d": 2,
     "kind": "agent",
     "id": "r3",
     "label": "Researcher 3",
     "from": 3.9,
     "to": 28.1,
     "detail": ""
    },
    "at": 28.1
   },
   {
    "kind": "plan",
    "data": {
     "plan": {
      "format_version": 1,
      "graph_id": "71bdacd7-a77d-4916-81cf-6e3a7faf908a",
      "name": "Hydroponics",
      "scope": "standard",
      "updated_at": "2026-12-07T05:33:47Z",
      "next_number": 76,
      "brief": {
       "learner": "Someone new to hydroponics who wants to grow food at home and maybe sell a little",
       "include": [
        "home and small commercial growing"
       ],
       "exclude": [],
       "pasted_topics": []
      },
      "built_with": {
       "model": "gemini-3.5-flash-lite",
       "temperature": 0,
       "seed": 7
      },
      "sources": [
       {
        "source_id": "ocw.mit.edu",
        "name": "MIT OpenCourseWare",
        "hidden": false,
        "status": "nothing_found",
        "detail": "0 kept",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "wikipedia.org",
        "name": "Wikipedia",
        "hidden": false,
        "status": "ok",
        "detail": "11 kept",
        "updated_at": "2026-12-07T05:33:47Z"
       },
       {
        "source_id": "instructables.com",
        "name": "Instructables",
        "hidden": false,
        "status": "ok",
        "detail": "6 kept",
        "updated_at": "2026-12-07T05:33:47Z"
       },
       {
        "source_id": "youtube.com",
        "name": "YouTube",
        "hidden": false,
        "status": "off",
        "detail": "",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "web",
        "name": "Web search",
        "hidden": false,
        "status": "not_needed",
        "detail": "",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "libretexts.org",
        "name": "LibreTexts",
        "hidden": false,
        "status": "ok",
        "detail": "2 kept",
        "updated_at": "2026-12-07T05:33:47Z"
       },
       {
        "source_id": "openstax.org",
        "name": "OpenStax",
        "hidden": false,
        "status": "ok",
        "detail": "1 kept",
        "updated_at": "2026-12-07T05:33:32Z"
       }
      ],
      "nodes": [
       {
        "node_id": "n01",
        "name": "Introduction to Hydroponics",
        "description": "The history of soil-less growing, how it compares with soil, the parts of a system, and its trade-offs.",
        "parent_ids": [],
        "known": true,
        "resources": null,
        "questions": [],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n03",
        "name": "Water Chemistry",
        "description": "Source water quality, pH and buffering, EC and dissolved solids, and dissolved oxygen.",
        "parent_ids": [],
        "known": true,
        "resources": null,
        "questions": [],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n04",
        "name": "Plant Nutrition",
        "description": "Macro- and micronutrients, how roots take them up, and signs of deficiency or toxicity.",
        "parent_ids": [],
        "known": false,
        "resources": [
         {
          "resource_id": "n04-r26",
          "type": "article",
          "source_id": "libretexts.org",
          "name": "4.3.1: Essential Elements - Biology LibreTexts",
          "url": "https://bio.libretexts.org/Bookshelves/Botany/Botany_(Ha_Morrow_and_Algiers)/04%3A_Plant_Physiology_and_Regulation/4.03%3A_Nutrition_and_Soils/4.3.01%3A_Essential_Elements",
          "description": "Explains essential plant elements, macronutrients, and how deficiencies lead to chlorosis or necrosis.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n04-r27",
          "type": "article",
          "source_id": "openstax.org",
          "name": "31.1 Nutritional Requirements of Plants - Biology 2e | OpenStax",
          "url": "https://openstax.org/books/biology-2e/pages/31-1-nutritional-requirements-of-plants",
          "description": "Illustrates specific nutrient deficiency symptoms in edible crops, such as calcium deficiency causing blossom end rot.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n04-r28",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Plant nutrition",
          "url": "https://en.wikipedia.org/wiki/Plant_nutrition",
          "description": "Details macronutrient functions and visual signs like nitrogen and phosphorus deficiency.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         }
        ],
        "questions": [
         {
          "question_id": "n04-q29",
          "question": "Which of the following is considered a primary macronutrient essential for plant growth in hydroponics?",
          "options": [
           "Iron",
           "Nitrogen",
           "Zinc",
           "Boron"
          ],
          "answer_index": 1,
          "explanation": "Nitrogen is a primary macronutrient required in large amounts for vegetative growth and chlorophyll production.",
          "resource_id": "n04-r26"
         },
         {
          "question_id": "n04-q30",
          "question": "What is the term for the yellowing of plant leaves due to a lack of chlorophyll, often caused by nutrient deficiencies?",
          "options": [
           "Necrosis",
           "Chlorosis",
           "Blossom end rot",
           "Transpiration"
          ],
          "answer_index": 1,
          "explanation": "Chlorosis refers to the yellowing of leaves resulting from inadequate chlorophyll production often linked to mineral deficiencies.",
          "resource_id": "n04-r26"
         },
         {
          "question_id": "n04-q31",
          "question": "In tomato crops, what disorder is commonly caused by a calcium deficiency?",
          "options": [
           "Powdery mildew",
           "Blossom end rot",
           "Root rot",
           "Tip burn"
          ],
          "answer_index": 1,
          "explanation": "Inadequate calcium uptake leads to cellular breakdown at the distal end of tomato fruits, known as blossom end rot.",
          "resource_id": "n04-r27"
         },
         {
          "question_id": "n04-q32",
          "question": "Which symptom frequently accompanies a severe nitrogen deficiency in many plants?",
          "options": [
           "Stunted growth and yellowing of older leaves",
           "Excessive fruit splitting",
           "Dark green shiny leaves",
           "Rapid root elongation"
          ],
          "answer_index": 0,
          "explanation": "Nitrogen deficiency typically manifests as slow or stunted growth alongside chlorosis starting in older leaves.",
          "resource_id": "n04-r28"
         },
         {
          "question_id": "n04-q33",
          "question": "How do roots primarily take up mineral nutrients in a hydroponic system?",
          "options": [
           "As solid organic debris",
           "As dissolved ions in the nutrient solution",
           "Through airborne gas absorption",
           "By consuming beneficial soil microbes"
          ],
          "answer_index": 1,
          "explanation": "Roots absorb essential nutrients that are fully dissolved as ions within the water-based nutrient solution.",
          "resource_id": null
         }
        ],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n05",
        "name": "Hydroponic Growing Media",
        "description": "Physical properties of substrates, inorganic and organic media, and how to choose one.",
        "parent_ids": [
         "n01"
        ],
        "known": false,
        "resources": [
         {
          "resource_id": "n05-r34",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Nutrient film technique",
          "url": "https://en.wikipedia.org/wiki/Nutrient_film_technique",
          "description": "Discusses commercial greenhouse crops grown using inert media such as rockwool.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n05-r35",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "Outlines hydroponic growing without soil and the use of inert substrates like perlite, gravel, and coconut coir.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n05-r36",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Organic hydroponics",
          "url": "https://en.wikipedia.org/wiki/Organic_hydroponics",
          "description": "Explains the challenges of using organic fertilizers and substrates in soilless systems.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         }
        ],
        "questions": [
         {
          "question_id": "n05-q37",
          "question": "What is the primary purpose of growing media in hydroponics?",
          "options": [
           "To supply all organic carbon to the plant",
           "To mechanically support plant roots in the absence of soil",
           "To permanently sterilize the water supply",
           "To replace the need for a water pump"
          ],
          "answer_index": 1,
          "explanation": "Inert substrates provide physical anchorage and mechanical support for root systems when soil is not used.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q38",
          "question": "Which of the following is commonly used as an organic hydroponic growing medium derived from coconut husks?",
          "options": [
           "Perlite",
           "Rockwool",
           "Coconut coir",
           "Expanded clay pebbles"
          ],
          "answer_index": 2,
          "explanation": "Coconut coir is a popular organic substrate processed from coconut husks that offers excellent water and air retention.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q39",
          "question": "What is a key advantage of inert inorganic media like perlite or expanded clay in hydroponics?",
          "options": [
           "They decompose quickly to feed the plant",
           "They do not react chemically with the nutrient solution or alter pH drastically",
           "They eliminate the need for oxygen",
           "They weigh more than soil"
          ],
          "answer_index": 1,
          "explanation": "Inert media do not contribute or break down into unpredictable nutrients, giving growers precise control over the solution.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q40",
          "question": "Which medium is widely used in commercial horticulture due to its fibrous structure formed from melted basalt rock and chalk?",
          "options": [
           "Rockwool",
           "Gravel",
           "Vermiculite",
           "Sand"
          ],
          "answer_index": 0,
          "explanation": "Rockwool is a major commercial substrate manufactured by spinning molten rock into fine fibers that hold moisture well.",
          "resource_id": "n05-r34"
         },
         {
          "question_id": "n05-q41",
          "question": "Why can managing organic substrates and fertilizers be more complex in hydroponics compared to traditional soil?",
          "options": [
           "Organic matter breaks down differently without soil microbes, potentially inhibiting plant growth",
           "Plants cannot absorb water in organic media",
           "Organic substrates dissolve instantly in pure water",
           "Inorganic media are illegal for home growers"
          ],
          "answer_index": 0,
          "explanation": "Without a full soil microflora ecosystem, organic materials may not break down properly and can foul the hydroponic system.",
          "resource_id": "n05-r36"
         }
        ],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n06",
        "name": "Nutrient Solution Management",
        "description": "Writing nutrient recipes, mixing and dosing, keeping pH and EC in range, and solution temperature.",
        "parent_ids": [
         "n03",
         "n04"
        ],
        "known": false,
        "resources": [
         {
          "resource_id": "n06-r42",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DIY Hydroponics - With Raspberry Pi",
          "url": "https://www.instructables.com/DIY-Hydroponics-With-Raspberry-Pi",
          "description": "Explains Electrical Conductivity (EC) as a measure of nutrient concentration and how to adjust it.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n06-r43",
          "type": "article",
          "source_id": "instructables.com",
          "name": "How to Mix Hydroponic Liquid Nutrient Solution",
          "url": "https://www.instructables.com/How-to-Mix-Hydroponic-Liquid-Nutrient-Solution",
          "description": "Provides step-by-step guidance on properly mixing and testing hydroponic liquid nutrient solutions.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n06-r44",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "Outlines routine maintenance of hydroponic solutions including periodic pH adjustment and refilling.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n06-r45",
          "type": "article",
          "source_id": "instructables.com",
          "name": "My Indoor DWC Hydroponics System : 10 Steps (with Pictures) - Instructables",
          "url": "https://www.instructables.com/My-Indoor-DWC-Hydroponics-System",
          "description": "Describes how nutrient levels and pH change over time as plants absorb elements from the reservoir.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         }
        ],
        "questions": [
         {
          "question_id": "n06-q46",
          "question": "What does Electrical Conductivity (EC) measure in a hydroponic nutrient solution?",
          "options": [
           "The total concentration of dissolved mineral ions in the water",
           "The exact temperature of the reservoir water",
           "The percentage of dissolved oxygen available for roots",
           "The turbidity or cloudiness of the solution"
          ],
          "answer_index": 0,
          "explanation": "EC measures the electrical current transported through water, which corresponds directly to the dissolved nutrient concentration.",
          "resource_id": "n06-r42"
         },
         {
          "question_id": "n06-q47",
          "question": "Why is regular pH monitoring essential for hydroponic nutrient solutions?",
          "options": [
           "To prevent the water from freezing in cold weather",
           "To ensure nutrient availability and prevent plant nutrient deficiencies",
           "To make the water change color for aesthetic purposes",
           "To eliminate the need for an EC meter entirely"
          ],
          "answer_index": 1,
          "explanation": "Proper pH ranges keep essential macro- and micronutrients chemically available for plant root absorption.",
          "resource_id": "n06-r44"
         },
         {
          "question_id": "n06-q48",
          "question": "What typically happens to the pH of a hydroponic nutrient solution as plants actively grow?",
          "options": [
           "It remains completely stable without any drift",
           "It fluctuates randomly regardless of plant uptake",
           "It tends to drift upwards as roots absorb nutrients",
           "It drops continuously to zero"
          ],
          "answer_index": 2,
          "explanation": "As plants absorb ions from the water, chemical changes cause the pH level to naturally rise over time.",
          "resource_id": "n06-r45"
         },
         {
          "question_id": "n06-q49",
          "question": "When preparing a liquid nutrient solution from concentrated formulas, what is best practice?",
          "options": [
           "Mix concentrated stock solutions directly together without water dilution",
           "Add concentrated nutrients directly to the water following proper mixing steps and test levels",
           "Never measure EC or pH after mixing",
           "Use untreated tap water without checking its initial properties"
          ],
          "answer_index": 1,
          "explanation": "Proper mixing and testing ensure your final solution has the right concentration and balanced chemistry for your crops.",
          "resource_id": "n06-r43"
         },
         {
          "question_id": "n06-q50",
          "question": "How do you correct an EC reading that is too low in your reservoir?",
          "options": [
           "Add plain distilled water until the reading increases",
           "Add more diluted nutrient solution or concentrated stock to raise the concentration",
           "Lower the solution temperature significantly",
           "Add pH UP solution"
          ],
          "answer_index": 1,
          "explanation": "Adding nutrient stock increases the concentration of dissolved minerals, thereby raising the EC measurement.",
          "resource_id": "n06-r42"
         }
        ],
        "best_score": null,
        "notes": "Buy a pH meter before starting this one."
       },
       {
        "node_id": "n08",
        "name": "Active Hydroponic Systems",
        "description": "Deep water culture, ebb and flow, drip irrigation, and pump and plumbing basics.",
        "parent_ids": [
         "n05"
        ],
        "known": false,
        "resources": [
         {
          "resource_id": "n08-r51",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "Explains ebb and flow (flood and drain) systems using pumps, timers, and an inert growing medium.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n08-r52",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DWC Hydroponics Growing System",
          "url": "https://www.instructables.com/DWC-Hydroponics-Growing-System",
          "description": "Guides through setting up a simple Deep Water Culture (DWC) 5-gallon bucket hydroponic system.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n08-r53",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Ebb and flow hydroponics",
          "url": "https://en.wikipedia.org/wiki/Ebb_and_flow_hydroponics",
          "description": "Describes how root oxygenation occurs during the drainage cycle of an ebb and flow system.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n08-r54",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Drip irrigation",
          "url": "https://en.wikipedia.org/wiki/Drip_irrigation",
          "description": "Outlines the components and operation of drip irrigation systems for delivering water directly to roots.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         }
        ],
        "questions": [
         {
          "question_id": "n08-q55",
          "question": "How do Deep Water Culture (DWC) systems supply oxygen to plant roots submerged in the reservoir?",
          "options": [
           "Through regular drainage cycles managed by a timer",
           "Using an air pump and airstone to continuously oxygenate the nutrient solution",
           "By relying entirely on stagnant water without any airflow",
           "Using top-mounted drip emitters exclusively"
          ],
          "answer_index": 1,
          "explanation": "DWC systems suspend plant roots directly in a nutrient solution that must be artificially aerated using an air pump and airstone.",
          "resource_id": "n08-r52"
         },
         {
          "question_id": "n08-q56",
          "question": "What is the primary mechanism of an ebb and flow (flood and drain) system?",
          "options": [
           "A pump intermittently floods the grow bed with nutrient solution before it drains back down",
           "Water continuously flows in a shallow, unbroken stream down a sloped pipe",
           "Plants hang in mid-air and are sprayed constantly with high-pressure misters",
           "Water is wicked upward using fabric ropes without any mechanical pumps"
          ],
          "answer_index": 0,
          "explanation": "Ebb and flow systems use a timer to periodically flood the root zone and then let the solution drain back into the reservoir.",
          "resource_id": "n08-r51"
         },
         {
          "question_id": "n08-q57",
          "question": "Why is root aeration critical during the 'ebb' phase of a flood and drain system?",
          "options": [
           "To dry out the roots completely and kill the plant",
           "To provide oxygen to the damp root surfaces after the water recedes",
           "To heat up the growing medium to high temperatures",
           "To prevent the water pump from overheating"
          ],
          "answer_index": 1,
          "explanation": "The high surface-to-mass ratio of the moisture film left on roots during the ebb phase facilitates essential re-oxygenation.",
          "resource_id": "n08-r53"
         },
         {
          "question_id": "n08-q58",
          "question": "What are the main components of a standard drip irrigation hydroponic setup?",
          "options": [
           "A network of valves, pipes, tubing, and emitters delivering water slowly to individual plants",
           "Large floating rafts moving on a conveyor belt",
           "Ultrasonic foggers enclosed in airtight chambers",
           "Sloped PVC channels without any tubing"
          ],
          "answer_index": 0,
          "explanation": "Drip systems distribute water and nutrients through a controlled network of plumbing, tubing, and targeted emitters.",
          "resource_id": "n08-r54"
         },
         {
          "question_id": "n08-q59",
          "question": "Which active hydroponic system type is particularly popular for small-scale home growers using 5-gallon buckets?",
          "options": [
           "Nutrient Film Technique (NFT)",
           "Deep Water Culture (DWC)",
           "Large-scale commercial canal systems",
           "High-pressure aeroponic towers"
          ],
          "answer_index": 1,
          "explanation": "DWC systems built in 5-gallon buckets are widely popular for home growers due to their simplicity and ease of maintenance.",
          "resource_id": "n08-r52"
         }
        ],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n10",
        "name": "Nutrient Film Technique",
        "description": "Channel design and slope, flow rate, root mat management, and recirculation.",
        "parent_ids": [
         "n06",
         "n08"
        ],
        "known": false,
        "resources": [
         {
          "resource_id": "n10-r60",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Nutrient film technique - Wikipedia",
          "url": "http://en.wikipedia.org/wiki/Nutrient_film_technique",
          "description": "Explains the foundational concept of the Nutrient Film Technique (NFT) where a very shallow stream of nutrient-rich water flows past bare plant roots.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:47Z"
         },
         {
          "resource_id": "n10-r61",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "Details recommended channel slopes and flow rates to prevent ponding and waterlogging in NFT systems.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:47Z"
         },
         {
          "resource_id": "n10-r62",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DIY Hydroponics - With Raspberry Pi",
          "url": "https://www.instructables.com/DIY-Hydroponics-With-Raspberry-Pi",
          "description": "Discusses continuous-flow solution culture and the importance of monitoring pH and electrical conductivity in NFT setups.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:47Z"
         }
        ],
        "questions": [
         {
          "question_id": "n10-q63",
          "question": "What is the primary characteristic of the Nutrient Film Technique (NFT)?",
          "options": [
           "Plants are completely submerged in deep stagnant water tanks.",
           "A very shallow stream or 'film' of nutrient solution continuously flows past bare plant roots.",
           "Roots are suspended in total darkness and sprayed with high-pressure mist every few minutes.",
           "Plants are grown in heavy organic soil that is flooded daily."
          ],
          "answer_index": 1,
          "explanation": "NFT relies on a continuous, shallow film of water flowing over the roots to supply water and nutrients while ensuring ample oxygen access.",
          "resource_id": "n10-r60"
         },
         {
          "question_id": "n10-q64",
          "question": "Why is a proper channel slope important in an NFT system design?",
          "options": [
           "It prevents local ponding and waterlogging by ensuring the nutrient solution flows smoothly.",
           "It speeds up the water so much that roots are blasted clean of debris.",
           "It eliminates the need for an external water reservoir and pump entirely.",
           "It stops roots from growing downward into the channel."
          ],
          "answer_index": 0,
          "explanation": "Proper slopes help prevent water from pooling in depressed areas, avoiding stagnant water pockets that can suffocate roots.",
          "resource_id": "n10-r61"
         },
         {
          "question_id": "n10-q65",
          "question": "What is a commonly recommended flow rate per channel in standard NFT setups?",
          "options": [
           "Around 1 liter per minute",
           "Exactly 50 liters per minute",
           "10 gallons per second",
           "Drops only, totaling 5 milliliters per hour"
          ],
          "answer_index": 0,
          "explanation": "Standard practice typically suggests around 1 L/min per channel to maintain a steady, shallow nutrient film without causing turbulence or starvation.",
          "resource_id": "n10-r61"
         },
         {
          "question_id": "n10-q66",
          "question": "How does continuous flow affect oxygen availability in an NFT system?",
          "options": [
           "It depletes all oxygen instantly, requiring frequent chemical oxygenators.",
           "The thin film of circulating solution has a high surface-to-mass ratio, facilitating great oxygen exchange for the roots.",
           "It stops roots from absorbing any oxygen at all.",
           "Oxygen is irrelevant because NFT plants only respire through their leaves."
          ],
          "answer_index": 1,
          "explanation": "A very thin film of water exposes a high surface area to air, allowing the roots to absorb sufficient oxygen directly.",
          "resource_id": "n10-r60"
         },
         {
          "question_id": "n10-q67",
          "question": "What key parameters must be carefully regulated in an active recirculating NFT system?",
          "options": [
           "Soil compaction and earthworm density",
           "pH levels and electrical conductivity (EC)",
           "Direct sunlight intensity and wind speed indoors",
           "Gravel size and organic compost ratios"
          ],
          "answer_index": 1,
          "explanation": "Regular monitoring and adjustment of pH and EC are crucial because plants continuously uptake ions and water from the recirculating stream.",
          "resource_id": "n10-r62"
         }
        ],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n15",
        "name": "Commercial System Design",
        "description": "Facility layout, plumbing and manifolds, automation and sensors, and biosecurity.",
        "parent_ids": [
         "n10"
        ],
        "known": false,
        "resources": [
         {
          "resource_id": "n15-r68",
          "type": "article",
          "source_id": "instructables.com",
          "name": "Vertical Hydroponic Farm",
          "url": "https://www.instructables.com/Vertical-Hydroponic-Farm",
          "description": "Explains automation strategies in hydroponic systems using microcontrollers for water cycles, lighting, and nutrient dosing.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:47Z"
         },
         {
          "resource_id": "n15-r69",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "Describes how commercial facilities govern complex irrigation and watering schedules using computer automation.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:47Z"
         },
         {
          "resource_id": "n15-r70",
          "type": "article",
          "source_id": "libretexts.org",
          "name": "1.13: Biosecurity - Medicine LibreTexts",
          "url": "https://med.libretexts.org/Bookshelves/Veterinary_Medicine/Veterinary_Preventive_Medicine/01%3A_Chapters/1.13%3A_Biosecurity",
          "description": "Outlines foundational biosecurity principles and disease spread risks in growing and agricultural facilities.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:47Z"
         }
        ],
        "questions": [
         {
          "question_id": "n15-q71",
          "question": "What is a primary advantage of incorporating basic automation and sensors in a small commercial hydroponic facility?",
          "options": [
           "It completely eliminates the need for any human oversight or harvesting labor.",
           "It allows precise, continuous monitoring and automated correction of variables like pH, EC, and watering cycles.",
           "It ensures the system never requires cleaning or water replacement.",
           "It increases electrical costs while reducing plant growth speed."
          ],
          "answer_index": 1,
          "explanation": "Automation and sensors enable tight control over critical environmental factors, ensuring stable growing conditions and consistent yields.",
          "resource_id": "n15-r68"
         },
         {
          "question_id": "n15-q72",
          "question": "In a commercial hydroponic setup, how are watering and nutrient delivery schedules typically managed?",
          "options": [
           "Manually with a watering can once a week",
           "Governed by computers, timers, or PLCs tailored to climate and crop stage",
           "Determined purely by random weather fluctuations outside",
           "By waiting until crops show visible signs of severe wilting"
          ],
          "answer_index": 1,
          "explanation": "Commercial operations rely on programmable controllers or computers to automatically adjust irrigation frequency based on multi-factorial parameters.",
          "resource_id": "n15-r69"
         },
         {
          "question_id": "n15-q73",
          "question": "What does biosecurity in a commercial growing facility primarily aim to prevent or manage?",
          "options": [
           "The entry and spread of plant diseases, pests, and contaminants",
           "The loss of electrical power from local utility companies",
           "The depreciation of facility real estate value",
           "The need for high-quality seeds"
          ],
          "answer_index": 0,
          "explanation": "Biosecurity practices focus on bioexclusion (keeping pathogens out) and biocontainment (managing outbreaks) to protect crop health.",
          "resource_id": "n15-r70"
         },
         {
          "question_id": "n15-q74",
          "question": "What is a major mathematical risk factor regarding disease spread in any agricultural facility?",
          "options": [
           "The color of the walls in the greenhouse",
           "The higher the number of plants or animals in a facility, the greater the potential risk and speed of disease spread.",
           "The distance from the nearest ocean",
           "The brand of PVC pipe used in the plumbing manifolds"
          ],
          "answer_index": 1,
          "explanation": "Higher density and scale increase the mathematical probability of transmitting pathogens quickly across a population.",
          "resource_id": "n15-r70"
         },
         {
          "question_id": "n15-q75",
          "question": "Why are properly engineered plumbing manifolds important in a commercial hydroponic facility layout?",
          "options": [
           "They ensure balanced and uniform distribution of nutrient solution across multiple rows or benches.",
           "They serve as decorative elements for facility tours.",
           "They eliminate all water pressure in the system.",
           "They replace the need for any nutrient reservoirs."
          ],
          "answer_index": 0,
          "explanation": "Manifolds correctly split and regulate flow to different sections or benches, ensuring every plant receives an equal share of water and nutrients.",
          "resource_id": null
         }
        ],
        "best_score": null,
        "notes": ""
       }
      ]
     },
     "written": [
      "n10",
      "n15"
     ]
    },
    "at": 28.1
   },
   {
    "kind": "row",
    "data": {
     "row": 2,
     "d": 1,
     "kind": "tool",
     "id": "lead",
     "label": "research_topics",
     "from": 3.9,
     "to": 28.1,
     "detail": ""
    },
    "at": 28.1
   },
   {
    "kind": "row",
    "data": {
     "row": 1,
     "d": 0,
     "kind": "agent",
     "id": "lead",
     "label": "Lead",
     "from": 0.0,
     "to": 28.1,
     "detail": ""
    },
    "at": 28.1
   },
   {
    "kind": "row",
    "data": {
     "row": 17,
     "d": 0,
     "kind": "agent",
     "id": "judge",
     "label": "Judge",
     "from": 28.1,
     "to": null,
     "detail": ""
    },
    "at": 28.1
   },
   {
    "kind": "row",
    "data": {
     "row": 17,
     "d": 0,
     "kind": "agent",
     "id": "judge",
     "label": "Judge",
     "from": 28.1,
     "to": 88.1,
     "detail": ""
    },
    "at": 88.1
   },
   {
    "kind": "row",
    "data": {
     "row": 18,
     "d": 0,
     "kind": "agent",
     "id": "judge",
     "label": "Judge",
     "from": 88.1,
     "to": null,
     "detail": ""
    },
    "at": 88.1
   },
   {
    "kind": "row",
    "data": {
     "row": 18,
     "d": 0,
     "kind": "agent",
     "id": "judge",
     "label": "Judge",
     "from": 88.1,
     "to": 114.9,
     "detail": ""
    },
    "at": 114.9
   },
   {
    "kind": "plan",
    "data": {
     "plan": {
      "format_version": 1,
      "graph_id": "71bdacd7-a77d-4916-81cf-6e3a7faf908a",
      "name": "Hydroponics",
      "scope": "standard",
      "updated_at": "2026-12-07T05:33:47Z",
      "next_number": 76,
      "brief": {
       "learner": "Someone new to hydroponics who wants to grow food at home and maybe sell a little",
       "include": [
        "home and small commercial growing"
       ],
       "exclude": [],
       "pasted_topics": []
      },
      "built_with": {
       "model": "gemini-3.5-flash-lite",
       "temperature": 0,
       "seed": 7
      },
      "sources": [
       {
        "source_id": "ocw.mit.edu",
        "name": "MIT OpenCourseWare",
        "hidden": false,
        "status": "nothing_found",
        "detail": "0 kept",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "wikipedia.org",
        "name": "Wikipedia",
        "hidden": false,
        "status": "ok",
        "detail": "11 kept",
        "updated_at": "2026-12-07T05:33:47Z"
       },
       {
        "source_id": "instructables.com",
        "name": "Instructables",
        "hidden": false,
        "status": "ok",
        "detail": "6 kept",
        "updated_at": "2026-12-07T05:33:47Z"
       },
       {
        "source_id": "youtube.com",
        "name": "YouTube",
        "hidden": false,
        "status": "off",
        "detail": "",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "web",
        "name": "Web search",
        "hidden": false,
        "status": "not_needed",
        "detail": "",
        "updated_at": "2026-12-07T05:33:32Z"
       },
       {
        "source_id": "libretexts.org",
        "name": "LibreTexts",
        "hidden": false,
        "status": "ok",
        "detail": "2 kept",
        "updated_at": "2026-12-07T05:33:47Z"
       },
       {
        "source_id": "openstax.org",
        "name": "OpenStax",
        "hidden": false,
        "status": "ok",
        "detail": "1 kept",
        "updated_at": "2026-12-07T05:33:32Z"
       }
      ],
      "nodes": [
       {
        "node_id": "n01",
        "name": "Introduction to Hydroponics",
        "description": "The history of soil-less growing, how it compares with soil, the parts of a system, and its trade-offs.",
        "parent_ids": [],
        "known": true,
        "resources": null,
        "questions": [],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n03",
        "name": "Water Chemistry",
        "description": "Source water quality, pH and buffering, EC and dissolved solids, and dissolved oxygen.",
        "parent_ids": [],
        "known": true,
        "resources": null,
        "questions": [],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n04",
        "name": "Plant Nutrition",
        "description": "Macro- and micronutrients, how roots take them up, and signs of deficiency or toxicity.",
        "parent_ids": [],
        "known": false,
        "resources": [
         {
          "resource_id": "n04-r26",
          "type": "article",
          "source_id": "libretexts.org",
          "name": "4.3.1: Essential Elements - Biology LibreTexts",
          "url": "https://bio.libretexts.org/Bookshelves/Botany/Botany_(Ha_Morrow_and_Algiers)/04%3A_Plant_Physiology_and_Regulation/4.03%3A_Nutrition_and_Soils/4.3.01%3A_Essential_Elements",
          "description": "Explains essential plant elements, macronutrients, and how deficiencies lead to chlorosis or necrosis.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n04-r27",
          "type": "article",
          "source_id": "openstax.org",
          "name": "31.1 Nutritional Requirements of Plants - Biology 2e | OpenStax",
          "url": "https://openstax.org/books/biology-2e/pages/31-1-nutritional-requirements-of-plants",
          "description": "Illustrates specific nutrient deficiency symptoms in edible crops, such as calcium deficiency causing blossom end rot.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n04-r28",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Plant nutrition",
          "url": "https://en.wikipedia.org/wiki/Plant_nutrition",
          "description": "Details macronutrient functions and visual signs like nitrogen and phosphorus deficiency.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         }
        ],
        "questions": [
         {
          "question_id": "n04-q29",
          "question": "Which of the following is considered a primary macronutrient essential for plant growth in hydroponics?",
          "options": [
           "Iron",
           "Nitrogen",
           "Zinc",
           "Boron"
          ],
          "answer_index": 1,
          "explanation": "Nitrogen is a primary macronutrient required in large amounts for vegetative growth and chlorophyll production.",
          "resource_id": "n04-r26"
         },
         {
          "question_id": "n04-q30",
          "question": "What is the term for the yellowing of plant leaves due to a lack of chlorophyll, often caused by nutrient deficiencies?",
          "options": [
           "Necrosis",
           "Chlorosis",
           "Blossom end rot",
           "Transpiration"
          ],
          "answer_index": 1,
          "explanation": "Chlorosis refers to the yellowing of leaves resulting from inadequate chlorophyll production often linked to mineral deficiencies.",
          "resource_id": "n04-r26"
         },
         {
          "question_id": "n04-q31",
          "question": "In tomato crops, what disorder is commonly caused by a calcium deficiency?",
          "options": [
           "Powdery mildew",
           "Blossom end rot",
           "Root rot",
           "Tip burn"
          ],
          "answer_index": 1,
          "explanation": "Inadequate calcium uptake leads to cellular breakdown at the distal end of tomato fruits, known as blossom end rot.",
          "resource_id": "n04-r27"
         },
         {
          "question_id": "n04-q32",
          "question": "Which symptom frequently accompanies a severe nitrogen deficiency in many plants?",
          "options": [
           "Stunted growth and yellowing of older leaves",
           "Excessive fruit splitting",
           "Dark green shiny leaves",
           "Rapid root elongation"
          ],
          "answer_index": 0,
          "explanation": "Nitrogen deficiency typically manifests as slow or stunted growth alongside chlorosis starting in older leaves.",
          "resource_id": "n04-r28"
         },
         {
          "question_id": "n04-q33",
          "question": "How do roots primarily take up mineral nutrients in a hydroponic system?",
          "options": [
           "As solid organic debris",
           "As dissolved ions in the nutrient solution",
           "Through airborne gas absorption",
           "By consuming beneficial soil microbes"
          ],
          "answer_index": 1,
          "explanation": "Roots absorb essential nutrients that are fully dissolved as ions within the water-based nutrient solution.",
          "resource_id": null
         }
        ],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n05",
        "name": "Hydroponic Growing Media",
        "description": "Physical properties of substrates, inorganic and organic media, and how to choose one.",
        "parent_ids": [
         "n01"
        ],
        "known": false,
        "resources": [
         {
          "resource_id": "n05-r34",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Nutrient film technique",
          "url": "https://en.wikipedia.org/wiki/Nutrient_film_technique",
          "description": "Discusses commercial greenhouse crops grown using inert media such as rockwool.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n05-r35",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "Outlines hydroponic growing without soil and the use of inert substrates like perlite, gravel, and coconut coir.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         },
         {
          "resource_id": "n05-r36",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Organic hydroponics",
          "url": "https://en.wikipedia.org/wiki/Organic_hydroponics",
          "description": "Explains the challenges of using organic fertilizers and substrates in soilless systems.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:32Z"
         }
        ],
        "questions": [
         {
          "question_id": "n05-q37",
          "question": "What is the primary purpose of growing media in hydroponics?",
          "options": [
           "To supply all organic carbon to the plant",
           "To mechanically support plant roots in the absence of soil",
           "To permanently sterilize the water supply",
           "To replace the need for a water pump"
          ],
          "answer_index": 1,
          "explanation": "Inert substrates provide physical anchorage and mechanical support for root systems when soil is not used.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q38",
          "question": "Which of the following is commonly used as an organic hydroponic growing medium derived from coconut husks?",
          "options": [
           "Perlite",
           "Rockwool",
           "Coconut coir",
           "Expanded clay pebbles"
          ],
          "answer_index": 2,
          "explanation": "Coconut coir is a popular organic substrate processed from coconut husks that offers excellent water and air retention.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q39",
          "question": "What is a key advantage of inert inorganic media like perlite or expanded clay in hydroponics?",
          "options": [
           "They decompose quickly to feed the plant",
           "They do not react chemically with the nutrient solution or alter pH drastically",
           "They eliminate the need for oxygen",
           "They weigh more than soil"
          ],
          "answer_index": 1,
          "explanation": "Inert media do not contribute or break down into unpredictable nutrients, giving growers precise control over the solution.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q40",
          "question": "Which medium is widely used in commercial horticulture due to its fibrous structure formed from melted basalt rock and chalk?",
          "options": [
           "Rockwool",
           "Gravel",
           "Vermiculite",
           "Sand"
          ],
          "answer_index": 0,
          "explanation": "Rockwool is a major commercial substrate manufactured by spinning molten rock into fine fibers that hold moisture well.",
          "resource_id": "n05-r34"
         },
         {
          "question_id": "n05-q41",
          "question": "Why can managing organic substrates and fertilizers be more complex in hydroponics compared to traditional soil?",
          "options": [
           "Organic matter breaks down differently without soil microbes, potentially inhibiting plant growth",
           "Plants cannot absorb water in organic media",
           "Organic substrates dissolve instantly in pure water",
           "Inorganic media are illegal for home growers"
          ],
          "answer_index": 0,
          "explanation": "Without a full soil microflora ecosystem, organic materials may not break down properly and can foul the hydroponic system.",
          "resource_id": "n05-r36"
         }
        ],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n06",
        "name": "Nutrient Solution Management",
        "description": "Writing nutrient recipes, mixing and dosing, keeping pH and EC in range, and solution temperature.",
        "parent_ids": [
         "n03",
         "n04"
        ],
        "known": false,
        "resources": [
         {
          "resource_id": "n06-r42",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DIY Hydroponics - With Raspberry Pi",
          "url": "https://www.instructables.com/DIY-Hydroponics-With-Raspberry-Pi",
          "description": "Explains Electrical Conductivity (EC) as a measure of nutrient concentration and how to adjust it.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n06-r43",
          "type": "article",
          "source_id": "instructables.com",
          "name": "How to Mix Hydroponic Liquid Nutrient Solution",
          "url": "https://www.instructables.com/How-to-Mix-Hydroponic-Liquid-Nutrient-Solution",
          "description": "Provides step-by-step guidance on properly mixing and testing hydroponic liquid nutrient solutions.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n06-r44",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "Outlines routine maintenance of hydroponic solutions including periodic pH adjustment and refilling.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n06-r45",
          "type": "article",
          "source_id": "instructables.com",
          "name": "My Indoor DWC Hydroponics System : 10 Steps (with Pictures) - Instructables",
          "url": "https://www.instructables.com/My-Indoor-DWC-Hydroponics-System",
          "description": "Describes how nutrient levels and pH change over time as plants absorb elements from the reservoir.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         }
        ],
        "questions": [
         {
          "question_id": "n06-q46",
          "question": "What does Electrical Conductivity (EC) measure in a hydroponic nutrient solution?",
          "options": [
           "The total concentration of dissolved mineral ions in the water",
           "The exact temperature of the reservoir water",
           "The percentage of dissolved oxygen available for roots",
           "The turbidity or cloudiness of the solution"
          ],
          "answer_index": 0,
          "explanation": "EC measures the electrical current transported through water, which corresponds directly to the dissolved nutrient concentration.",
          "resource_id": "n06-r42"
         },
         {
          "question_id": "n06-q47",
          "question": "Why is regular pH monitoring essential for hydroponic nutrient solutions?",
          "options": [
           "To prevent the water from freezing in cold weather",
           "To ensure nutrient availability and prevent plant nutrient deficiencies",
           "To make the water change color for aesthetic purposes",
           "To eliminate the need for an EC meter entirely"
          ],
          "answer_index": 1,
          "explanation": "Proper pH ranges keep essential macro- and micronutrients chemically available for plant root absorption.",
          "resource_id": "n06-r44"
         },
         {
          "question_id": "n06-q48",
          "question": "What typically happens to the pH of a hydroponic nutrient solution as plants actively grow?",
          "options": [
           "It remains completely stable without any drift",
           "It fluctuates randomly regardless of plant uptake",
           "It tends to drift upwards as roots absorb nutrients",
           "It drops continuously to zero"
          ],
          "answer_index": 2,
          "explanation": "As plants absorb ions from the water, chemical changes cause the pH level to naturally rise over time.",
          "resource_id": "n06-r45"
         },
         {
          "question_id": "n06-q49",
          "question": "When preparing a liquid nutrient solution from concentrated formulas, what is best practice?",
          "options": [
           "Mix concentrated stock solutions directly together without water dilution",
           "Add concentrated nutrients directly to the water following proper mixing steps and test levels",
           "Never measure EC or pH after mixing",
           "Use untreated tap water without checking its initial properties"
          ],
          "answer_index": 1,
          "explanation": "Proper mixing and testing ensure your final solution has the right concentration and balanced chemistry for your crops.",
          "resource_id": "n06-r43"
         },
         {
          "question_id": "n06-q50",
          "question": "How do you correct an EC reading that is too low in your reservoir?",
          "options": [
           "Add plain distilled water until the reading increases",
           "Add more diluted nutrient solution or concentrated stock to raise the concentration",
           "Lower the solution temperature significantly",
           "Add pH UP solution"
          ],
          "answer_index": 1,
          "explanation": "Adding nutrient stock increases the concentration of dissolved minerals, thereby raising the EC measurement.",
          "resource_id": "n06-r42"
         }
        ],
        "best_score": null,
        "notes": "Buy a pH meter before starting this one."
       },
       {
        "node_id": "n08",
        "name": "Active Hydroponic Systems",
        "description": "Deep water culture, ebb and flow, drip irrigation, and pump and plumbing basics.",
        "parent_ids": [
         "n05"
        ],
        "known": false,
        "resources": [
         {
          "resource_id": "n08-r51",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "Explains ebb and flow (flood and drain) systems using pumps, timers, and an inert growing medium.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n08-r52",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DWC Hydroponics Growing System",
          "url": "https://www.instructables.com/DWC-Hydroponics-Growing-System",
          "description": "Guides through setting up a simple Deep Water Culture (DWC) 5-gallon bucket hydroponic system.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n08-r53",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Ebb and flow hydroponics",
          "url": "https://en.wikipedia.org/wiki/Ebb_and_flow_hydroponics",
          "description": "Describes how root oxygenation occurs during the drainage cycle of an ebb and flow system.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         },
         {
          "resource_id": "n08-r54",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Drip irrigation",
          "url": "https://en.wikipedia.org/wiki/Drip_irrigation",
          "description": "Outlines the components and operation of drip irrigation systems for delivering water directly to roots.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:42Z"
         }
        ],
        "questions": [
         {
          "question_id": "n08-q55",
          "question": "How do Deep Water Culture (DWC) systems supply oxygen to plant roots submerged in the reservoir?",
          "options": [
           "Through regular drainage cycles managed by a timer",
           "Using an air pump and airstone to continuously oxygenate the nutrient solution",
           "By relying entirely on stagnant water without any airflow",
           "Using top-mounted drip emitters exclusively"
          ],
          "answer_index": 1,
          "explanation": "DWC systems suspend plant roots directly in a nutrient solution that must be artificially aerated using an air pump and airstone.",
          "resource_id": "n08-r52"
         },
         {
          "question_id": "n08-q56",
          "question": "What is the primary mechanism of an ebb and flow (flood and drain) system?",
          "options": [
           "A pump intermittently floods the grow bed with nutrient solution before it drains back down",
           "Water continuously flows in a shallow, unbroken stream down a sloped pipe",
           "Plants hang in mid-air and are sprayed constantly with high-pressure misters",
           "Water is wicked upward using fabric ropes without any mechanical pumps"
          ],
          "answer_index": 0,
          "explanation": "Ebb and flow systems use a timer to periodically flood the root zone and then let the solution drain back into the reservoir.",
          "resource_id": "n08-r51"
         },
         {
          "question_id": "n08-q57",
          "question": "Why is root aeration critical during the 'ebb' phase of a flood and drain system?",
          "options": [
           "To dry out the roots completely and kill the plant",
           "To provide oxygen to the damp root surfaces after the water recedes",
           "To heat up the growing medium to high temperatures",
           "To prevent the water pump from overheating"
          ],
          "answer_index": 1,
          "explanation": "The high surface-to-mass ratio of the moisture film left on roots during the ebb phase facilitates essential re-oxygenation.",
          "resource_id": "n08-r53"
         },
         {
          "question_id": "n08-q58",
          "question": "What are the main components of a standard drip irrigation hydroponic setup?",
          "options": [
           "A network of valves, pipes, tubing, and emitters delivering water slowly to individual plants",
           "Large floating rafts moving on a conveyor belt",
           "Ultrasonic foggers enclosed in airtight chambers",
           "Sloped PVC channels without any tubing"
          ],
          "answer_index": 0,
          "explanation": "Drip systems distribute water and nutrients through a controlled network of plumbing, tubing, and targeted emitters.",
          "resource_id": "n08-r54"
         },
         {
          "question_id": "n08-q59",
          "question": "Which active hydroponic system type is particularly popular for small-scale home growers using 5-gallon buckets?",
          "options": [
           "Nutrient Film Technique (NFT)",
           "Deep Water Culture (DWC)",
           "Large-scale commercial canal systems",
           "High-pressure aeroponic towers"
          ],
          "answer_index": 1,
          "explanation": "DWC systems built in 5-gallon buckets are widely popular for home growers due to their simplicity and ease of maintenance.",
          "resource_id": "n08-r52"
         }
        ],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n10",
        "name": "Nutrient Film Technique",
        "description": "Channel design and slope, flow rate, root mat management, and recirculation.",
        "parent_ids": [
         "n06",
         "n08"
        ],
        "known": false,
        "resources": [
         {
          "resource_id": "n10-r60",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Nutrient film technique - Wikipedia",
          "url": "http://en.wikipedia.org/wiki/Nutrient_film_technique",
          "description": "Explains the foundational concept of the Nutrient Film Technique (NFT) where a very shallow stream of nutrient-rich water flows past bare plant roots.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:47Z"
         },
         {
          "resource_id": "n10-r61",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "Details recommended channel slopes and flow rates to prevent ponding and waterlogging in NFT systems.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:47Z"
         },
         {
          "resource_id": "n10-r62",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DIY Hydroponics - With Raspberry Pi",
          "url": "https://www.instructables.com/DIY-Hydroponics-With-Raspberry-Pi",
          "description": "Discusses continuous-flow solution culture and the importance of monitoring pH and electrical conductivity in NFT setups.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:47Z"
         }
        ],
        "questions": [
         {
          "question_id": "n10-q63",
          "question": "What is the primary characteristic of the Nutrient Film Technique (NFT)?",
          "options": [
           "Plants are completely submerged in deep stagnant water tanks.",
           "A very shallow stream or 'film' of nutrient solution continuously flows past bare plant roots.",
           "Roots are suspended in total darkness and sprayed with high-pressure mist every few minutes.",
           "Plants are grown in heavy organic soil that is flooded daily."
          ],
          "answer_index": 1,
          "explanation": "NFT relies on a continuous, shallow film of water flowing over the roots to supply water and nutrients while ensuring ample oxygen access.",
          "resource_id": "n10-r60"
         },
         {
          "question_id": "n10-q64",
          "question": "Why is a proper channel slope important in an NFT system design?",
          "options": [
           "It prevents local ponding and waterlogging by ensuring the nutrient solution flows smoothly.",
           "It speeds up the water so much that roots are blasted clean of debris.",
           "It eliminates the need for an external water reservoir and pump entirely.",
           "It stops roots from growing downward into the channel."
          ],
          "answer_index": 0,
          "explanation": "Proper slopes help prevent water from pooling in depressed areas, avoiding stagnant water pockets that can suffocate roots.",
          "resource_id": "n10-r61"
         },
         {
          "question_id": "n10-q65",
          "question": "What is a commonly recommended flow rate per channel in standard NFT setups?",
          "options": [
           "Around 1 liter per minute",
           "Exactly 50 liters per minute",
           "10 gallons per second",
           "Drops only, totaling 5 milliliters per hour"
          ],
          "answer_index": 0,
          "explanation": "Standard practice typically suggests around 1 L/min per channel to maintain a steady, shallow nutrient film without causing turbulence or starvation.",
          "resource_id": "n10-r61"
         },
         {
          "question_id": "n10-q66",
          "question": "How does continuous flow affect oxygen availability in an NFT system?",
          "options": [
           "It depletes all oxygen instantly, requiring frequent chemical oxygenators.",
           "The thin film of circulating solution has a high surface-to-mass ratio, facilitating great oxygen exchange for the roots.",
           "It stops roots from absorbing any oxygen at all.",
           "Oxygen is irrelevant because NFT plants only respire through their leaves."
          ],
          "answer_index": 1,
          "explanation": "A very thin film of water exposes a high surface area to air, allowing the roots to absorb sufficient oxygen directly.",
          "resource_id": "n10-r60"
         },
         {
          "question_id": "n10-q67",
          "question": "What key parameters must be carefully regulated in an active recirculating NFT system?",
          "options": [
           "Soil compaction and earthworm density",
           "pH levels and electrical conductivity (EC)",
           "Direct sunlight intensity and wind speed indoors",
           "Gravel size and organic compost ratios"
          ],
          "answer_index": 1,
          "explanation": "Regular monitoring and adjustment of pH and EC are crucial because plants continuously uptake ions and water from the recirculating stream.",
          "resource_id": "n10-r62"
         }
        ],
        "best_score": null,
        "notes": ""
       },
       {
        "node_id": "n15",
        "name": "Commercial System Design",
        "description": "Facility layout, plumbing and manifolds, automation and sensors, and biosecurity.",
        "parent_ids": [
         "n10"
        ],
        "known": false,
        "resources": [
         {
          "resource_id": "n15-r68",
          "type": "article",
          "source_id": "instructables.com",
          "name": "Vertical Hydroponic Farm",
          "url": "https://www.instructables.com/Vertical-Hydroponic-Farm",
          "description": "Explains automation strategies in hydroponic systems using microcontrollers for water cycles, lighting, and nutrient dosing.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:47Z"
         },
         {
          "resource_id": "n15-r69",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "Describes how commercial facilities govern complex irrigation and watering schedules using computer automation.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:47Z"
         },
         {
          "resource_id": "n15-r70",
          "type": "article",
          "source_id": "libretexts.org",
          "name": "1.13: Biosecurity - Medicine LibreTexts",
          "url": "https://med.libretexts.org/Bookshelves/Veterinary_Medicine/Veterinary_Preventive_Medicine/01%3A_Chapters/1.13%3A_Biosecurity",
          "description": "Outlines foundational biosecurity principles and disease spread risks in growing and agricultural facilities.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T05:33:47Z"
         }
        ],
        "questions": [
         {
          "question_id": "n15-q71",
          "question": "What is a primary advantage of incorporating basic automation and sensors in a small commercial hydroponic facility?",
          "options": [
           "It completely eliminates the need for any human oversight or harvesting labor.",
           "It allows precise, continuous monitoring and automated correction of variables like pH, EC, and watering cycles.",
           "It ensures the system never requires cleaning or water replacement.",
           "It increases electrical costs while reducing plant growth speed."
          ],
          "answer_index": 1,
          "explanation": "Automation and sensors enable tight control over critical environmental factors, ensuring stable growing conditions and consistent yields.",
          "resource_id": "n15-r68"
         },
         {
          "question_id": "n15-q72",
          "question": "In a commercial hydroponic setup, how are watering and nutrient delivery schedules typically managed?",
          "options": [
           "Manually with a watering can once a week",
           "Governed by computers, timers, or PLCs tailored to climate and crop stage",
           "Determined purely by random weather fluctuations outside",
           "By waiting until crops show visible signs of severe wilting"
          ],
          "answer_index": 1,
          "explanation": "Commercial operations rely on programmable controllers or computers to automatically adjust irrigation frequency based on multi-factorial parameters.",
          "resource_id": "n15-r69"
         },
         {
          "question_id": "n15-q73",
          "question": "What does biosecurity in a commercial growing facility primarily aim to prevent or manage?",
          "options": [
           "The entry and spread of plant diseases, pests, and contaminants",
           "The loss of electrical power from local utility companies",
           "The depreciation of facility real estate value",
           "The need for high-quality seeds"
          ],
          "answer_index": 0,
          "explanation": "Biosecurity practices focus on bioexclusion (keeping pathogens out) and biocontainment (managing outbreaks) to protect crop health.",
          "resource_id": "n15-r70"
         },
         {
          "question_id": "n15-q74",
          "question": "What is a major mathematical risk factor regarding disease spread in any agricultural facility?",
          "options": [
           "The color of the walls in the greenhouse",
           "The higher the number of plants or animals in a facility, the greater the potential risk and speed of disease spread.",
           "The distance from the nearest ocean",
           "The brand of PVC pipe used in the plumbing manifolds"
          ],
          "answer_index": 1,
          "explanation": "Higher density and scale increase the mathematical probability of transmitting pathogens quickly across a population.",
          "resource_id": "n15-r70"
         },
         {
          "question_id": "n15-q75",
          "question": "Why are properly engineered plumbing manifolds important in a commercial hydroponic facility layout?",
          "options": [
           "They ensure balanced and uniform distribution of nutrient solution across multiple rows or benches.",
           "They serve as decorative elements for facility tours.",
           "They eliminate all water pressure in the system.",
           "They replace the need for any nutrient reservoirs."
          ],
          "answer_index": 0,
          "explanation": "Manifolds correctly split and regulate flow to different sections or benches, ensuring every plant receives an equal share of water and nutrients.",
          "resource_id": null
         }
        ],
        "best_score": null,
        "notes": ""
       }
      ]
     },
     "written": []
    },
    "at": 114.9
   },
   {
    "kind": "built",
    "data": {
     "researched": [
      "n04",
      "n05",
      "n06",
      "n08",
      "n10",
      "n15"
     ],
     "flagged": {
      "n15": "Rule 2 violated: Resource 3 is from veterinary medicine and is off-topic for plant hydroponic commercial biosecurity."
     },
     "unchecked": [],
     "out_of_time": [
      "judge"
     ],
     "message": "These topics still need work: Commercial System Design (Rule 2 violated: Resource 3 is from veterinary medicine and is off-topic for plant hydroponic commercial biosecurity).",
     "card": null,
     "cards": ""
    },
    "at": 114.9
   },
   {
    "kind": "end",
    "data": {
     "status": "done"
    },
    "at": 114.9
   }
  ]
 },
 "apply": {
  "plan": {
   "format_version": 1,
   "graph_id": "71bdacd7-a77d-4916-81cf-6e3a7faf908a",
   "name": "Hydroponics",
   "scope": "standard",
   "updated_at": "2026-12-07T02:15:32Z",
   "next_number": 27,
   "brief": {
    "learner": "Someone new to hydroponics who wants to grow food at home and maybe sell a little",
    "include": [
     "home and small commercial growing"
    ],
    "exclude": [],
    "pasted_topics": []
   },
   "built_with": {
    "model": "gemini-3.5-flash-lite",
    "temperature": 0,
    "seed": 7
   },
   "sources": [
    {
     "source_id": "ocw.mit.edu",
     "name": "MIT OpenCourseWare",
     "hidden": false,
     "status": "nothing_found",
     "detail": "0 kept",
     "updated_at": "2026-12-03T05:10:00Z"
    },
    {
     "source_id": "wikipedia.org",
     "name": "Wikipedia",
     "hidden": false,
     "status": "ok",
     "detail": "1 kept",
     "updated_at": "2026-12-03T05:10:00Z"
    },
    {
     "source_id": "instructables.com",
     "name": "Instructables",
     "hidden": false,
     "status": "ok",
     "detail": "1 kept",
     "updated_at": "2026-12-03T05:10:00Z"
    },
    {
     "source_id": "youtube.com",
     "name": "YouTube",
     "hidden": false,
     "status": "ok",
     "detail": "1 kept",
     "updated_at": "2026-12-04T20:47:27Z"
    },
    {
     "source_id": "web",
     "name": "Web search",
     "hidden": false,
     "status": "ok",
     "detail": "1 kept",
     "updated_at": "2026-12-03T05:10:00Z"
    }
   ],
   "nodes": [
    {
     "node_id": "n01",
     "name": "Introduction to Hydroponics",
     "description": "The history of soil-less growing, how it compares with soil, the parts of a system, and its trade-offs.",
     "parent_ids": [],
     "known": true,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": ""
    },
    {
     "node_id": "n03",
     "name": "Water Chemistry",
     "description": "Source water quality, pH and buffering, EC and dissolved solids, and dissolved oxygen.",
     "parent_ids": [],
     "known": true,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": ""
    },
    {
     "node_id": "n04",
     "name": "Plant Nutrition",
     "description": "Macro- and micronutrients, how roots take them up, and signs of deficiency or toxicity.",
     "parent_ids": [],
     "known": true,
     "resources": [
      {
       "resource_id": "n04-r19",
       "type": "article",
       "source_id": "wikipedia.org",
       "name": "Plant nutrition",
       "url": "https://en.wikipedia.org/wiki/Plant_nutrition",
       "description": "Overview of the essential nutrients.",
       "hidden": false,
       "done": true,
       "updated_at": "2026-12-03T05:10:00Z"
      }
     ],
     "questions": [],
     "best_score": null,
     "notes": ""
    },
    {
     "node_id": "n05",
     "name": "Hydroponic Growing Media",
     "description": "Physical properties of substrates, inorganic and organic media, and how to choose one.",
     "parent_ids": [
      "n01"
     ],
     "known": false,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": ""
    },
    {
     "node_id": "n06",
     "name": "Nutrient Solution Management",
     "description": "Writing nutrient recipes, mixing and dosing, keeping pH and EC in range, and solution temperature.",
     "parent_ids": [
      "n03",
      "n04"
     ],
     "known": false,
     "resources": [
      {
       "resource_id": "n06-r20",
       "type": "article",
       "source_id": "web",
       "name": "Hydroponics Systems: Nutrient Solution Programs and Recipes",
       "url": "https://extension.psu.edu/hydroponics-systems-nutrient-solution-programs-and-recipes",
       "description": "University extension guide to recipes.",
       "hidden": false,
       "done": true,
       "updated_at": "2026-12-03T05:10:00Z"
      },
      {
       "resource_id": "n06-r21",
       "type": "article",
       "source_id": "instructables.com",
       "name": "How to Mix Hydroponic Liquid Nutrient Solution",
       "url": "https://www.instructables.com/How-to-Mix-Hydroponic-Liquid-Nutrient-Solution",
       "description": "Hands-on mixing steps.",
       "hidden": false,
       "done": false,
       "updated_at": "2026-12-03T05:10:00Z"
      },
      {
       "resource_id": "n06-r22",
       "type": "video",
       "source_id": "youtube.com",
       "name": "How To Mix Hydroponic Nutrients For Beginners",
       "url": "https://www.youtube.com/watch?v=kyM5xeI1Q6M",
       "description": "Beginner walk-through of mixing.",
       "hidden": false,
       "done": false,
       "updated_at": "2026-12-04T20:47:27Z"
      }
     ],
     "questions": [
      {
       "question_id": "n06-q23",
       "question": "What does a nutrient recipe mainly set?",
       "options": [
        "The target amount of each nutrient element",
        "The pump's flow rate",
        "The hours of light per day",
        "The spacing between plants"
       ],
       "answer_index": 0,
       "explanation": "A recipe lists a target concentration, usually in ppm, for each element.",
       "resource_id": "n06-r20"
      },
      {
       "question_id": "n06-q24",
       "question": "Why are the A and B concentrates added to the water separately?",
       "options": [
        "Mixed undiluted, some nutrients form solids plants can't use",
        "It keeps the solution cool",
        "Plants absorb part A first",
        "It lowers the EC reading"
       ],
       "answer_index": 0,
       "explanation": "Concentrated calcium can bind with sulfates and phosphates and settle out.",
       "resource_id": "n06-r21"
      },
      {
       "question_id": "n06-q25",
       "question": "Which two readings tell you whether a nutrient solution needs adjusting?",
       "options": [
        "pH and EC",
        "Plant height and leaf color",
        "Pump flow and tank size",
        "Air temperature and humidity"
       ],
       "answer_index": 0,
       "explanation": "pH affects nutrient uptake, and EC tracks the total dissolved nutrients.",
       "resource_id": null
      }
     ],
     "best_score": 0.67,
     "notes": "Buy a pH meter before starting this one."
    },
    {
     "node_id": "n08",
     "name": "Active Hydroponic Systems",
     "description": "Deep water culture, ebb and flow, drip irrigation, and pump and plumbing basics.",
     "parent_ids": [
      "n05"
     ],
     "known": false,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": ""
    },
    {
     "node_id": "n10",
     "name": "Nutrient Film Technique",
     "description": "Channel design and slope, flow rate, root mat management, and recirculation.",
     "parent_ids": [
      "n08",
      "n26"
     ],
     "known": false,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": ""
    },
    {
     "node_id": "n15",
     "name": "Commercial System Design",
     "description": "Facility layout, plumbing and manifolds, automation and sensors, and biosecurity.",
     "parent_ids": [
      "n10"
     ],
     "known": false,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": ""
    },
    {
     "node_id": "n26",
     "name": "Pest and Disease Management",
     "description": "Identifying common pests and diseases in indoor growing, preventive measures, organic and chemical controls, and integrated pest management (IPM).",
     "parent_ids": [
      "n06"
     ],
     "known": false,
     "resources": null,
     "questions": [],
     "best_score": null,
     "notes": ""
    }
   ]
  },
  "research": [
   "n26"
  ]
 }
};
