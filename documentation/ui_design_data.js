/* The UI design page's data, in the app's own formats (tests/test_ui_data.py checks it against plan.py and the server):
   plan: documentation/plan_example.json. chats: three chat turns recorded 12/6 in Testing mode, each with what the page
   sent and every event the server streamed back (the third asks for changes to the example plan). quota: GET /quota
   on Cloud Run, 12/6. apply: POST /apply's answer for the third turn's changes card on the example plan. build: rows
   in the server's format, made by hand until step 14 records a real build. */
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
