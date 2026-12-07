/* The UI design page's data, in the app's own formats (tests/test_ui_data.py checks it against plan.py and the server):
   plan: documentation/plan_example.json. chats: three chat turns recorded 12/6 in Testing mode, each with what the page
   sent and every event the server streamed back (the third asks for changes to the example plan). quota: GET /quota
   on Cloud Run, 12/6. apply: POST /apply's answer for the third turn's changes card on the example plan. build: a real
   build of the example plan's six topics not marked known, recorded 12/7 (its plan before the build, the topics, and
   every event with the second it arrived): the judge flags one topic and its redo passes. The strip's Building demo
   shows it at moments, and the fake server replays it. */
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
     "detail": "",
     "input": "",
     "output": "",
     "error": ""
    },
    "at": 0.0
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
     "to": null,
     "detail": "",
     "input": "Topics to research:\n- n04: Plant Nutrition. Macro- and micronutrients, how roots take them up, and signs of deficiency or toxicity.\n- n05: Hydroponic Growing Media (after Introduction to Hydroponics). Physical properties of substrates, inorganic and organic media, and how to choose one.\n- n06: Nutrient Solution Management (after Water Chemistry, Plant Nutrition). Writing nutrient recipes, mixing and dosing, keeping pH and EC in range, and solution temperature.\n- n08: Active Hydroponic Systems (after Hydroponic Growing Media). Deep water culture, ebb and flow, drip irrigation, and pump and plumbing basics.\n- n10: Nutrient Film Technique (after Nutrient Solution Management, Active Hydroponic Systems). Channel design and slope, flow rate, root mat management, and recirculation.\n- n15: Commercial System Design (after Nutrient Film Technique). Facility layout, plumbing and manifolds, automation and sensors, and biosecurity.\n\n---\n\nMapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,\neach linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,\nplus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner\napproves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers\nsearch, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back\nto the lead to be redone.\n\nYou are the lead. The learner has approved the map below, and your job is to hand its topics to the researchers.\n\nThe map: Hydroponics, standard scope, 8 topics.\nThe learner: Someone new to hydroponics who wants to grow food at home and maybe sell a little.\nThey want included: home and small commercial growing.\n\nYou get the topics to research, each with its id, name, prerequisites and a one-sentence description the mapper wrote\nfor this learner; on a redo, also why each is redone: the judge's note on what to fix, or that its research failed.\n\nFor each topic, write its focus: one or two sentences telling its researcher what this learner needs from it, at the\nlevel its description sets, and what to leave to neighbouring topics. On a redo, the focus must say how to fix what\nthe note says.\n\nThen call research_topics with every topic and its focus, in the order given.\n",
     "output": "",
     "error": ""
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
     "from": 12.8,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"focus\": \"Focus on essential macro- and micronutrients for edible crops, how roots absorb them in water, and practical ways to identify and fix common nutrient deficiencies or toxicities at home. Leave advanced biochemistry of ion channels and complex fertilizer chemistry to Nutrient Solution Management.\",\n   \"node_id\": \"n04\"\n  },\n  {\n   \"focus\": \"Focus on comparing common inorganic and organic media suitable for home and small-scale food production, helping the learner choose the right substrate for different setups. Leave advanced irrigation frequency tuning to the active and drip system topics.\",\n   \"node_id\": \"n05\"\n  },\n  {\n   \"focus\": \"Focus on practical steps for mixing nutrient recipes, dosing, and daily monitoring of pH, EC, and temperature for home and small commercial setups. Leave the initial water source purification and basic water chemistry parameters to the prerequisite water chemistry topic.\",\n   \"node_id\": \"n06\"\n  },\n  {\n   \"focus\": \"Focus on how Deep Water Culture, Ebb and Flow, and Drip systems operate, including basic pumps and plumbing for home and small commercial scales. Leave specific channel design for NFT and large facility layouts for Commercial System Design.\",\n   \"node_id\": \"n08\"\n  },\n  {\n   \"focus\": \"Focus on the practical mechanics of Nutrient Film Technique channels, slopes, flow rates, and recirculation tailored for reliable food production. Leave general pump sizing and basic active system types to Active Hydroponic Systems.\",\n   \"node_id\": \"n10\"\n  },\n  {\n   \"focus\": \"Focus on scaling up from home growing to a small commercial facility, covering efficient layout, manifolds, basic automation, sensors, and biosecurity practices. Leave individual system mechanics and nutrient mixing details to the specific preceding system and solution topics.\",\n   \"node_id\": \"n15\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 12.8
   },
   {
    "kind": "row",
    "data": {
     "row": 3,
     "d": 2,
     "kind": "agent",
     "id": "r1",
     "label": "Researcher 1",
     "from": 12.8,
     "to": null,
     "detail": "",
     "input": "",
     "output": "",
     "error": ""
    },
    "at": 12.8
   },
   {
    "kind": "row",
    "data": {
     "row": 4,
     "d": 2,
     "kind": "agent",
     "id": "r2",
     "label": "Researcher 2",
     "from": 12.8,
     "to": null,
     "detail": "",
     "input": "",
     "output": "",
     "error": ""
    },
    "at": 12.8
   },
   {
    "kind": "row",
    "data": {
     "row": 5,
     "d": 2,
     "kind": "agent",
     "id": "r3",
     "label": "Researcher 3",
     "from": 12.8,
     "to": null,
     "detail": "",
     "input": "",
     "output": "",
     "error": ""
    },
    "at": 12.8
   },
   {
    "kind": "row",
    "data": {
     "row": 3,
     "d": 2,
     "kind": "agent",
     "id": "r1",
     "label": "Researcher 1",
     "from": 12.8,
     "to": null,
     "detail": "",
     "input": "Your topics:\n- n04: Plant Nutrition. Macro- and micronutrients, how roots take them up, and signs of deficiency or toxicity. Focus: Focus on essential macro- and micronutrients for edible crops, how roots absorb them in water, and practical ways to identify and fix common nutrient deficiencies or toxicities at home. Leave advanced biochemistry of ion channels and complex fertilizer chemistry to Nutrient Solution Management.\n- n05: Hydroponic Growing Media. Physical properties of substrates, inorganic and organic media, and how to choose one. Focus: Focus on comparing common inorganic and organic media suitable for home and small-scale food production, helping the learner choose the right substrate for different setups. Leave advanced irrigation frequency tuning to the active and drip system topics.\n\n---\n\nMapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,\neach linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,\nplus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner\napproves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers\nsearch, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back\nto the lead to be redone.\n\nYou are a researcher. You have some topics of the map below; for each one, find the best learning resources with\nyour search tools and write a short quiz.\n\nThe map: Hydroponics, standard scope, 8 topics.\nThe learner: Someone new to hydroponics who wants to grow food at home and maybe sell a little.\nThey want included: home and small commercial growing.\n\nYou get your topics, each with its id, name, a description the mapper wrote for this learner, and a focus the lead\nwrote for you.\n\n1. In your first turn, call every search tool you need at once, each with all your topics and a short search query\n   per topic: search_articles, search_videos and search_courses for every topic, and search_papers only for topics\n   where research papers suit this learner. Papers are written for experts: keep one only if this learner could\n   follow it, which a beginner almost never can.\n2. Keep up to 6 results per topic, as many good ones as you found, the most useful first and mixing kinds\n   (videos, readings, a course or paper where they fit). Keep a result only if it is in English, on the topic and its\n   focus, at this learner's level, and from a trustworthy source that is safe for them; keep at least one video when\n   a good one was found. Keep a result only by the id a tool gave it (r1, r2, ...). If nothing fits, keep nothing.\n3. Write 5 multiple-choice questions per topic, each with 4 options and exactly one right, a\n   one-sentence explanation that supports the answer, and the id of the kept result it draws on, if any. Test what\n   this learner should understand about the topic, not details of one resource, and don't repeat a question.\n\nThe judge then checks your resources and quizzes, and the topics it flags may be redone. A tool that says a budget\nis used up or a source failed has nothing more to give: carry on with what you have.\n",
     "output": "",
     "error": ""
    },
    "at": 12.8
   },
   {
    "kind": "row",
    "data": {
     "row": 4,
     "d": 2,
     "kind": "agent",
     "id": "r2",
     "label": "Researcher 2",
     "from": 12.8,
     "to": null,
     "detail": "",
     "input": "Your topics:\n- n06: Nutrient Solution Management. Writing nutrient recipes, mixing and dosing, keeping pH and EC in range, and solution temperature. Focus: Focus on practical steps for mixing nutrient recipes, dosing, and daily monitoring of pH, EC, and temperature for home and small commercial setups. Leave the initial water source purification and basic water chemistry parameters to the prerequisite water chemistry topic.\n- n08: Active Hydroponic Systems. Deep water culture, ebb and flow, drip irrigation, and pump and plumbing basics. Focus: Focus on how Deep Water Culture, Ebb and Flow, and Drip systems operate, including basic pumps and plumbing for home and small commercial scales. Leave specific channel design for NFT and large facility layouts for Commercial System Design.\n\n---\n\nMapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,\neach linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,\nplus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner\napproves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers\nsearch, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back\nto the lead to be redone.\n\nYou are a researcher. You have some topics of the map below; for each one, find the best learning resources with\nyour search tools and write a short quiz.\n\nThe map: Hydroponics, standard scope, 8 topics.\nThe learner: Someone new to hydroponics who wants to grow food at home and maybe sell a little.\nThey want included: home and small commercial growing.\n\nYou get your topics, each with its id, name, a description the mapper wrote for this learner, and a focus the lead\nwrote for you.\n\n1. In your first turn, call every search tool you need at once, each with all your topics and a short search query\n   per topic: search_articles, search_videos and search_courses for every topic, and search_papers only for topics\n   where research papers suit this learner. Papers are written for experts: keep one only if this learner could\n   follow it, which a beginner almost never can.\n2. Keep up to 6 results per topic, as many good ones as you found, the most useful first and mixing kinds\n   (videos, readings, a course or paper where they fit). Keep a result only if it is in English, on the topic and its\n   focus, at this learner's level, and from a trustworthy source that is safe for them; keep at least one video when\n   a good one was found. Keep a result only by the id a tool gave it (r1, r2, ...). If nothing fits, keep nothing.\n3. Write 5 multiple-choice questions per topic, each with 4 options and exactly one right, a\n   one-sentence explanation that supports the answer, and the id of the kept result it draws on, if any. Test what\n   this learner should understand about the topic, not details of one resource, and don't repeat a question.\n\nThe judge then checks your resources and quizzes, and the topics it flags may be redone. A tool that says a budget\nis used up or a source failed has nothing more to give: carry on with what you have.\n",
     "output": "",
     "error": ""
    },
    "at": 12.8
   },
   {
    "kind": "row",
    "data": {
     "row": 5,
     "d": 2,
     "kind": "agent",
     "id": "r3",
     "label": "Researcher 3",
     "from": 12.8,
     "to": null,
     "detail": "",
     "input": "Your topics:\n- n10: Nutrient Film Technique. Channel design and slope, flow rate, root mat management, and recirculation. Focus: Focus on the practical mechanics of Nutrient Film Technique channels, slopes, flow rates, and recirculation tailored for reliable food production. Leave general pump sizing and basic active system types to Active Hydroponic Systems.\n- n15: Commercial System Design. Facility layout, plumbing and manifolds, automation and sensors, and biosecurity. Focus: Focus on scaling up from home growing to a small commercial facility, covering efficient layout, manifolds, basic automation, sensors, and biosecurity practices. Leave individual system mechanics and nutrient mixing details to the specific preceding system and solution topics.\n\n---\n\nMapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,\neach linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,\nplus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner\napproves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers\nsearch, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back\nto the lead to be redone.\n\nYou are a researcher. You have some topics of the map below; for each one, find the best learning resources with\nyour search tools and write a short quiz.\n\nThe map: Hydroponics, standard scope, 8 topics.\nThe learner: Someone new to hydroponics who wants to grow food at home and maybe sell a little.\nThey want included: home and small commercial growing.\n\nYou get your topics, each with its id, name, a description the mapper wrote for this learner, and a focus the lead\nwrote for you.\n\n1. In your first turn, call every search tool you need at once, each with all your topics and a short search query\n   per topic: search_articles, search_videos and search_courses for every topic, and search_papers only for topics\n   where research papers suit this learner. Papers are written for experts: keep one only if this learner could\n   follow it, which a beginner almost never can.\n2. Keep up to 6 results per topic, as many good ones as you found, the most useful first and mixing kinds\n   (videos, readings, a course or paper where they fit). Keep a result only if it is in English, on the topic and its\n   focus, at this learner's level, and from a trustworthy source that is safe for them; keep at least one video when\n   a good one was found. Keep a result only by the id a tool gave it (r1, r2, ...). If nothing fits, keep nothing.\n3. Write 5 multiple-choice questions per topic, each with 4 options and exactly one right, a\n   one-sentence explanation that supports the answer, and the id of the kept result it draws on, if any. Test what\n   this learner should understand about the topic, not details of one resource, and don't repeat a question.\n\nThe judge then checks your resources and quizzes, and the topics it flags may be redone. A tool that says a budget\nis used up or a source failed has nothing more to give: carry on with what you have.\n",
     "output": "",
     "error": ""
    },
    "at": 12.8
   },
   {
    "kind": "row",
    "data": {
     "row": 6,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_articles",
     "from": 14.6,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n04\",\n   \"query\": \"hydroponics plant nutrition macro micronutrients deficiency home growing\"\n  },\n  {\n   \"query\": \"hydroponic growing media substrates home growing comparison\",\n   \"node_id\": \"n05\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 14.6
   },
   {
    "kind": "row",
    "data": {
     "row": 7,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_videos",
     "from": 14.6,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n04\",\n   \"query\": \"hydroponics plant nutrition deficiency toxicity home growers\"\n  },\n  {\n   \"query\": \"hydroponic growing media substrates comparison home grower\",\n   \"node_id\": \"n05\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 14.6
   },
   {
    "kind": "row",
    "data": {
     "row": 8,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_courses",
     "from": 14.6,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n04\",\n   \"query\": \"hydroponics plant nutrition course\"\n  },\n  {\n   \"query\": \"hydroponics growing media course\",\n   \"node_id\": \"n05\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 14.6
   },
   {
    "kind": "row",
    "data": {
     "row": 9,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_papers",
     "from": 14.6,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"query\": \"hydroponics nutrient deficiency edible crops\",\n   \"node_id\": \"n04\"\n  }\n ],\n \"hugging_face\": false\n}",
     "output": "",
     "error": ""
    },
    "at": 14.6
   },
   {
    "kind": "row",
    "data": {
     "row": 8,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_courses",
     "from": 14.6,
     "to": 14.9,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n04\",\n   \"query\": \"hydroponics plant nutrition course\"\n  },\n  {\n   \"query\": \"hydroponics growing media course\",\n   \"node_id\": \"n05\"\n  }\n ]\n}",
     "output": "[\n {\n  \"node_id\": \"n04\",\n  \"results\": []\n },\n {\n  \"node_id\": \"n05\",\n  \"results\": []\n }\n]",
     "error": ""
    },
    "at": 14.9
   },
   {
    "kind": "row",
    "data": {
     "row": 9,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_papers",
     "from": 14.6,
     "to": 14.9,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"query\": \"hydroponics nutrient deficiency edible crops\",\n   \"node_id\": \"n04\"\n  }\n ],\n \"hugging_face\": false\n}",
     "output": "[\n {\n  \"node_id\": \"n04\",\n  \"results\": []\n }\n]",
     "error": ""
    },
    "at": 14.9
   },
   {
    "kind": "row",
    "data": {
     "row": 10,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_articles",
     "from": 15.0,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n06\",\n   \"query\": \"nutrient solution management hydroponics pH EC mixing dosing\"\n  },\n  {\n   \"query\": \"active hydroponic systems DWC ebb and flow drip irrigation plumbing\",\n   \"node_id\": \"n08\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 15.0
   },
   {
    "kind": "row",
    "data": {
     "row": 11,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_videos",
     "from": 15.0,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"query\": \"how to mix hydroponic nutrients pH EC monitoring temperature\",\n   \"node_id\": \"n06\"\n  },\n  {\n   \"query\": \"deep water culture ebb and flow drip hydroponic systems explained\",\n   \"node_id\": \"n08\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 15.0
   },
   {
    "kind": "row",
    "data": {
     "row": 12,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_courses",
     "from": 15.0,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n06\",\n   \"query\": \"hydroponic nutrient management\"\n  },\n  {\n   \"query\": \"hydroponic systems design\",\n   \"node_id\": \"n08\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 15.0
   },
   {
    "kind": "row",
    "data": {
     "row": 13,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_papers",
     "from": 15.0,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"query\": \"nutrient solution management hydroponics\",\n   \"node_id\": \"n06\"\n  },\n  {\n   \"node_id\": \"n08\",\n   \"query\": \"hydroponic systems DWC ebb flow\"\n  }\n ],\n \"hugging_face\": false\n}",
     "output": "",
     "error": ""
    },
    "at": 15.0
   },
   {
    "kind": "row",
    "data": {
     "row": 12,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_courses",
     "from": 15.0,
     "to": 15.1,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n06\",\n   \"query\": \"hydroponic nutrient management\"\n  },\n  {\n   \"query\": \"hydroponic systems design\",\n   \"node_id\": \"n08\"\n  }\n ]\n}",
     "output": "[\n {\n  \"node_id\": \"n06\",\n  \"results\": []\n },\n {\n  \"node_id\": \"n08\",\n  \"results\": [\n   {\n    \"id\": \"r1\",\n    \"type\": \"course\",\n    \"source\": \"learn.mit.edu\",\n    \"title\": \"D-Lab I: Development\",\n    \"text\": \"\"\n   }\n  ]\n }\n]",
     "error": ""
    },
    "at": 15.1
   },
   {
    "kind": "row",
    "data": {
     "row": 6,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_articles",
     "from": 14.6,
     "to": 15.7,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n04\",\n   \"query\": \"hydroponics plant nutrition macro micronutrients deficiency home growing\"\n  },\n  {\n   \"query\": \"hydroponic growing media substrates home growing comparison\",\n   \"node_id\": \"n05\"\n  }\n ]\n}",
     "output": "[\n {\n  \"node_id\": \"n04\",\n  \"results\": [\n   {\n    \"id\": \"r2\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Plant nutrition\",\n    \"text\": \"Hydroponics is a method for growing plants in a water-nutrient solution without using nutrient-rich soil or substrates. Researchers and home gardeners can grow their plants in a controlled environment. The most common artificial nutrient solution is the Hoagland solution, developed by D. R. Hoagland and W. C. Snyder in 1933. The solution (known as A-Z solution) consists of all the essential macro- and micronutrients in the correct proportions necessary for most plant growth. An aerator is used [...] Plants must obtain the following mineral nutrients from their growing medium: - The macronutrie\"\n   },\n   {\n    \"id\": \"r3\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Hydroponics\",\n    \"text\": \"The formulation of hydroponic solutions is an application of plant nutrition, with nutrient deficiency symptoms mirroring those found in traditional soil based agriculture. However, the underlying chemistry of hydroponic solutions can differ from soil chemistry in many significant ways. Important differences include: [...] are summarized in the following table. For essential nutrients, concentrations below these ranges often lead to nutrient deficiencies while exceeding these ranges can lead to nutrient toxicity. Optimum nutrition concentrations for plant varieties are found empirically by exp\"\n   },\n   {\n    \"id\": \"r4\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Zinc deficiency (plant disorder) - Wikipedia\",\n    \"text\": \"# Zinc deficiency (plant disorder) Carbonic anhydrase, an enzymethat requires zinc (gray sphere in this image), is essential for plant health. [\\\\[1\\\\]](#cite_note-1) Zinc deficiency occurs when plant growth is limited because the plant cannot take up sufficient quantities of this essential micronutrient from its growing medium. Zinc is one of the most important micronutrients.[\\\\[2\\\\]](#cite_note-2) ## Symptoms [edit] Visible deficiency symptoms include:[\\\\[3\\\\]](#cite_note-Alloway2008-3) [...] ## Treatment [edit] Zinc is an essential micronutrient which means it is essential for plant growth and d\"\n   },\n   {\n    \"id\": \"r5\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Ebb and flow hydroponics\",\n    \"text\": \"in its use of water and plant nutrient reagents. Root disease occurrence and nutrient element insufficiency can occur without repeated use of the solution without proper oxygenation of the containers that are flooded. Because it is a \\\"closed\\\" system, the re-circulated nutrient solution requires monitoring every time the system flows back the reservoir for pH and PPM. Within the growing period, the nutrient solution may require replacement. The rooting medium may require washing to remove root [...] Also, most ebb and flow systems use a recycling reservoir to flood the growing containers. Over \"\n   },\n   {\n    \"id\": \"r6\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Molybdenum deficiency (plant disorder) - Wikipedia\",\n    \"text\": \"# Molybdenum deficiency (plant disorder) Molybdenum (Mo) deficiency occurs when plant growth is limited because the plant cannot take up sufficient quantities of this essential micronutrient from its growing medium. For crops growing in soil, this may be a result of low concentrations of Mo in the soil as a whole (i.e. the parent material of the soil is low in Mo), or because the soil Mo is held in forms that are not available to plants \u2013 sorption of Mo is strongest in acid soils. [...] [edit] Molybdenum is an essential micronutrient which means it is essential for plant growth and development\"\n   },\n   {\n    \"id\": \"r7\",\n    \"type\": \"article\",\n    \"source\": \"khanacademy.org\",\n    \"title\": \"Role of Macro and Micro Elements (video) | Khan Academy\",\n    \"text\": \"Did you know that every leaf, root, flower, and fruit owes its existence to just a handful of powerful elements? In this video, we uncover the secret life of macro- and micronutrients\u2014the 17 essential elements that drive every heartbeat of plant biology. From macronutrients like Nitrogen, Phosphorus to micronutrients like Iron, Manganese, Zinc, Boron, and Molybdenum that act as enzyme cofactors, photosynthesis boosters, hormone helpers, and nitrogen-fixation catalysts\u2014each one has a unique, [...] Role of Macro and Micro Elements Deficiency Symptoms of Essential Elements Mechanism of Absorption\"\n   },\n   {\n    \"id\": \"r8\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Iron deficiency (plant disorder) - Wikipedia\",\n    \"text\": \"Title: Iron deficiency (plant disorder) - Wikipedia # Iron deficiency (plant disorder). * Simple English \\\"Iron deficiency (plant disorder) \u2013 Simple English\\\"). * Talk \\\"Discuss improvements to the content page [t]\\\"). * Edit&action=edit \\\"Edit the source code of this page [e]\\\"). Iron deficiency showing chlorotic leaves in a lemon tree. **Iron (Fe) deficiency** is a plant disorder also known as \\\"lime-induced chlorosis\\\". It can be confused with manganese deficiency \\\"Manganese deficiency (plant)\\\"). If soil iron concentration is high, in spite of this it can become unavailable for absorption if soil p\"\n   },\n   {\n    \"id\": \"r9\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Organic hydroponics - Wikipedia\",\n    \"text\": \"Organics also present some health benefits. Since soil-based organic agriculture uses less pesticides, it has lower toxic residues than plants grown with inorganic fertilizer by approximately 75%.[\\\\[5\\\\]](#cite_note-5)[\\\\[6\\\\]](#cite_note-:2-6) While there is inconclusive research on whether it is more nutritious than conventional agriculture, a meta analysis of plant nutrition found that soil-grown organic food is higher in antioxidants.[\\\\[6\\\\]](#cite_note-:2-6) ## Challenges [edit] [...] Successful use of organic fertilizers can be more difficult in hydroponic systems than in fields, where benef\"\n   },\n   {\n    \"id\": \"r10\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Calcium deficiency (plant) - Wikipedia\",\n    \"text\": \"## Causes \\\\[edit] Acidic, sandy, or coarse soils often contain less calcium. Uneven soil moisture and overuse of fertilizers can also cause calcium deficiency. At times, even with sufficient calcium in the soil, it can be in an insoluble form and is then unusable by the plant or it could be attributed to a \\\"transport protein\\\".\\\\ Soils containing high phosphorus are particularly susceptible to creating insoluble forms of calcium.\\\\[citation needed] [...] Calcium and magnesium are opposed within the plant cells, and have antagonistic interactions. As a result, a homeostatic balance between Ca and \"\n   },\n   {\n    \"id\": \"r11\",\n    \"type\": \"article\",\n    \"source\": \"libretexts.org\",\n    \"title\": \"2.2: Micronutrients - Medicine LibreTexts\",\n    \"text\": \"## Food Production and Harvesting: How It Affects Micronutrient Availability The essence of food production depends on the quality of the soil food is grown in as plants extract nutrients from the soil. This makes up the nutrient composition of the plant. [...] | Vegetarian-style diet | Defining feature | Impact on micronutrient status | Possible supplementation needed | | Lacto-ovo-vegetarian | Plant-based foods, excluding meat and fish | Potential deficiency in vitamin B12, iron, zinc, and omega-3 fatty acids | Vitamin B12, iron | | Pescatarian | Includes fish, excludes meat and dairy produc\"\n   },\n   {\n    \"id\": \"r12\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"DIY Mason Jar Hydroponics System\",\n    \"text\": \"Title: DIY Mason Jar Hydroponics System Image 1: Autodesk Instructables logo. ### DIY Mason Jar Hydroponics System. Image 4: DIY Mason Jar Hydroponics System. Most people have an extra Mason jar lying around at home, and there are so many ways to reuse them. Here, you'll find an easy, inexpensive way to create a hydroponics system with one! Hydroponics systems are advantageous for home use because they are simple, mess-free, and allow you to grow plants with minimal space. 6. Herb Cutting _(see Step 1)_. ## Step 1: Propagate Your Herb. Image 8: Propagate Your Herb. First, pick the herb that yo\"\n   },\n   {\n    \"id\": \"r13\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Nutrient deficiency - Wikipedia\",\n    \"text\": \"- Malnutrition, a condition in animals that results from a diet deficient in calories and/or essential nutrients - Micronutrient deficiency, a lack of one or more of the micronutrients required for plant or animal health - Avitaminosis, any disease caused by chronic or long-term vitamin deficiency or caused by a defect in metabolic conversion - Mineral deficiency, a lack of dietary minerals that are needed for an organism's proper health [...] # Nutrient deficiency Nutrient deficiency may refer to:\"\n   },\n   {\n    \"id\": \"r14\",\n    \"type\": \"article\",\n    \"source\": \"libretexts.org\",\n    \"title\": \"2.2: Micronutrients - Medicine LibreTexts\",\n    \"text\": \"| Table 5.10 . Summary of Popular Diets Defining Features and Impact on Micronutrient Status 36 | | | | ------| | Vegetarian-style diet | Defining feature | Impact on micronutrient status | Possible supplementation needed | | Lacto-ovo-vegetarian | Plant-based foods, excluding meat and fish | Potential deficiency in vitamin B12, iron, zinc, and omega-3 fatty acids | Vitamin B12, iron | [...] Previous chapters have reviewed food preparation and cooking methods that promote the preparation of high-quality whole foods and meals. Furthermore, well-planned diets can ensure that healthy individuals \"\n   },\n   {\n    \"id\": \"r15\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"DIY Hydroponics - Instructables\",\n    \"text\": \"# DIY Hydroponics. DIY Hydroponics gives you full step-by-step instructions for 18 projects to get your indoor harvest growing. Learn how to get started in the field of hydroponics with projects that range from beginner to fully automated watering systems with grow lights. All projects come from Instructables.com, are written by home-growing experts, and contain pictures for each step so you can get growing today! *Instructables is the most popular project-sharing community on the Internet. DIY Hydroponics gives you full step-by-step instructions for 18 projects to get your indoor harvest grow\"\n   },\n   {\n    \"id\": \"r16\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Molybdenum deficiency - Wikipedia\",\n    \"text\": \"Title: Molybdenum deficiency - Wikipedia # Molybdenum deficiency. This article is about molybdenum deficiency in humans. For the same deficiency in plants, see Molybdenum deficiency (plant disorder) \\\"Molybdenum deficiency (plant disorder)\\\"). **Molybdenum deficiency** refers to the clinical consequences of inadequate intake of molybdenum in the diet \\\"Diet (nutrition)\\\"). Because the amount of molybdenum required is very small, and the element is plentiful, molybdenum deficiency \\\"Deficiency (medicine)\\\") has never been observed in healthy people. However, it has been seen once, in 1981, in an exce\"\n   },\n   {\n    \"id\": \"r17\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Mason Jar Hydroponics\",\n    \"text\": \"## Resources Why publish Get started Help Sitemap Who we are ## Follow @instructables @autodeskedu \u00a9 2026 Autodesk, Inc.|Terms of service|Privacy statement|Privacy settings|Do not sell or share my personal information|Legal notices & trademarks [...] # Mason Jar Hydroponics Projects ContestsTeachers Sign upLog in Image 1: Autodesk Instructables logo ProjectsContestsTeachers []( []( Log InSign Up ## About Instructables is a community for people who are passionate about making. We are supported by Autodesk, a global leader in design and make technology. Autodesk ## Projects Circuits Workshop Des\"\n   }\n  ]\n },\n {\n  \"node_id\": \"n05\",\n  \"results\": [\n   {\n    \"id\": \"r18\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"DIY Hydroponic Growing Bottle\",\n    \"text\": \"Reduce material, without the need of LECA balls, hence further simplify the growing system. Besides, reduction of cost to purchase & maintenance (washing the LECA balls) is omitted, hence save water too! With all these savings of resources, costs & trouble, decent crops are still being able to get out of this simple system relatively compare to the usual hydroponic (Kratky Method). [...] Furthermore, it is highly mobile & versatile, occupying less foot print space for any little home corner decoration. Best of all, it is much cleaner & less messy instead of dealing with dirt (which are more pe\"\n   },\n   {\n    \"id\": \"r19\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Automated Hydroponic System\",\n    \"text\": \"I bought a fancy cups fro the shop then i used the solder to make holes through the cup. I used grow rock as my growing medium. unfortunately its very expensive here in Jordan. It's heavy enough to provide secure support for your plant's, but still light weight. Grow rocks are a non-degradable, sterile growing medium that holds moisture, has a neutral pH, and also will wick up nutrient solution to the root systems of your plants. this grow media is reusable, it can be cleaned, sterilized, then [...] sterilized, then reused again. one of the most popular growing medium used for hydroponics. [..\"\n   },\n   {\n    \"id\": \"r20\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"First-timer Hydroponic: the Wick System Incl. Vermiponics and Major Fail : 9 Steps (with Pictures) - Instructables\",\n    \"text\": \"* Expanded clay balls ( as growing medium, but you can use whatever you want from classical earth to dedicated hydroponic medium). With 2 buckets, one on each other, water doesn't need to travel up very far to get to the growing media with plants. As you have only the wick to provide food and water to your plant, at least until they have grown enough roots to reach by themselves the nutrients solution, wick system are not suitable for hungry thirsty plants. Thus we have to **drill holes** in order to have the water going up (by capillarity) and **to be able to feed the reservoir with fresh wat\"\n   },\n   {\n    \"id\": \"r21\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Substrate (biology)\",\n    \"text\": \"In biology, a substrate is the surface on which an organism (such as a plant, fungus, or animal) lives. A substrate can include biotic or abiotic materials and animals. For example, encrusting algae that lives on a rock (its substrate) can be itself a substrate for an animal that lives on top of the algae. Inert substrates are used as growing support materials in the hydroponic cultivation of plants. In biology substrates are often activated by the nanoscopic process of substrate presentation. [...] (PVC), polycarbonate, etc. Monolayer of cell must be grown. Moreover, plastic beads of polystyr\"\n   },\n   {\n    \"id\": \"r22\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Vertical Hydroponic System\",\n    \"text\": \"This vertical hydroponic system turned out to be super clean, space-efficient, and very low-maintenance to grow fresh produce at home. Of course, I have a few things I would change if I came back to working on this project. Given more time, I'd definitely look into incorporating more automation and electronics. Things like automatic pH regulation, water temperature control, EC monitoring, etc. In addition to collecting more data about the plants growing using this system and comparing it with [...] #### Planting 1. Seeds (lettuce or other leafy greens) 2. Sponge 3. Germination tray or shallow \"\n   },\n   {\n    \"id\": \"r23\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Home Made Vertical Hydroponic System\",\n    \"text\": \"I am wondering about better materials to use than epoxy (which is pretty toxic), and now I am planning on just using normal schedule 40 PVC cement, as that's already intended for safe use with water lines. Why did you use the epoxy? It seems like a bad choice to be around plants and water for plants, just for safety concerns. Is there any reason not to use PVC cement? Flag Not nice Inappropriate Spam Reply 10 replies [...] A lot of things like epoxy, PVC cement, concrete are toxic during their chemical reaction stage but are inert after that. Epoxy and PVC cement are used in home aquariums, bu\"\n   },\n   {\n    \"id\": \"r24\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Making a Cheap Hydroponic System, the Kratky Way : 5 Steps - Instructables\",\n    \"text\": \"Title: Making a Cheap Hydroponic System, the Kratky Way : 5 Steps - Instructables # Making a Cheap Hydroponic System, the Kratky Way. From Instructables: https://www.instructables.com/Making-a-Cheap-Hydroponic-System-the-Kratky-Way/. How to Grow Fruits, Vegetables & Houseplants Without Soil The Secrets of Hydroponic Gardening Revealed: The Secrets of Hydroponic Gardening Revealed (Back to Basics) and you can decide if hydroponics is good for you. An excellent article by Shannon McKee on the Kratky method of Hydroponics. ## Step 1: So What Is Kratky Hydroponics. I am also by nature cheap and li\"\n   },\n   {\n    \"id\": \"r25\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Easily Grow Hydroponic Tomatoes Inside or Outside (without an Air Pump)\",\n    \"text\": \"Title: Easily Grow Hydroponic Tomatoes Inside or Outside (without an Air Pump) ### Easily Grow Hydroponic Tomatoes Inside or Outside (without an Air Pump). Image 5: Easily Grow Hydroponic Tomatoes Inside or Outside (without an Air Pump). Growing tomatoes hydroponically is more simple than you may realize, and it creates vibrant and healthy plants. Whether you are growing in a greenhouse, under grow lights indoors, or outside under natural sun, this cheap and simple method will give great results without much hassle or expense. The embedded video shows all the steps here in more detail and help\"\n   },\n   {\n    \"id\": \"r26\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Hydroponic Soda Bottle System : 12 Steps - Instructables\",\n    \"text\": \"# Hydroponic Soda Bottle System. ## Introduction: Hydroponic Soda Bottle System. Hydroponics is growing plants without dirt. ## Step 1: Gather Supplies. Empty 2 liter soda bottle. Perlite (available at your local Home Depot or Amazon). Peat Moss (available at your local Home Depot or Amazon). ## Step 2: Prepare the Soda Bottle. Rinse your 2 liter soda bottle, draw a black line ~ in the middle of the bottle, and cut the bottle in two. ## Step 3: Create the Wick. Stick the sock halfway through the soda bottle top. You may need to cut the sock down but use a piece large enough to fully block the \"\n   },\n   {\n    \"id\": \"r27\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Vertical Hydroponic Farm\",\n    \"text\": \"Flag Not nice Inappropriate Spam Reply Image 223: Avatar image of SaraM148Accyjohn12 years ago Hi Great project. What size and type are the pots? And whats the material that's in the pots? Flag Not nice Inappropriate Spam Reply 3 replies Image 224: Avatar image of BLT RoboticsBLT Robotics12 years ago Thanks, The pots are 2\\\" net pots. I got them at amazon. The media is clay pellets, not sure if it's a brand name but I've heard them referred to as hydroton. [...] Hydroponics is a subset of hydroculture and is a method of growing plants using mineral nutrient solutions, in water, without soil. [.\"\n   },\n   {\n    \"id\": \"r28\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Ultrasonic hydroponic fogger\",\n    \"text\": \"Ultrasonic hydroponic foggers can be used in conjunction with prior advances such as aeroponic misters or even ebb and flow systems to help improve humidity levels (mimicking a rainforest canopy) and increase nutrien \u2026",
     "error": ""
    },
    "at": 15.7
   },
   {
    "kind": "row",
    "data": {
     "row": 7,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_videos",
     "from": 14.6,
     "to": 16.4,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n04\",\n   \"query\": \"hydroponics plant nutrition deficiency toxicity home growers\"\n  },\n  {\n   \"query\": \"hydroponic growing media substrates comparison home grower\",\n   \"node_id\": \"n05\"\n  }\n ]\n}",
     "output": "[\n {\n  \"node_id\": \"n04\",\n  \"results\": [\n   {\n    \"id\": \"r36\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Spotting Common Nutrient Deficiencies By Understanding The Subtleties Of Leaf Chlorosis\",\n    \"text\": \"My One Pound Plant step-by-step guide so you can replicate my grows - https://www.humble-growth.com/offers/LW3FpxoF/checkout Free One Pound Plant Checklist - https://www.humble-growth.com/pl/2148853356 My AC Infinity Affiliate Portal. Shop for 10% off (use code humblegrowth if needed) https://www.acinfinity.com/?ref=HumbleGrowth&utm_campaign=affiliate_promotions&utm_medium=social&utm_source=affiliate The EC/ PH meter I use - https://acinfinity.com/hydroponic-meter-pro-kit-all-in-one-ph-pen-interchangeable-probe/?ref=HumbleGrowth&search_query=ph%2Fec&searchuuid=9c14f62e-1a54-4255-838f-60bc1f753\"\n   },\n   {\n    \"id\": \"r37\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Plant Nutrition 101: All Plant Nutrients and Deficiencies Explained\",\n    \"text\": \"Ready for a test? With paper and pencil, make a list of ALL nutrients that plants need to grow properly. We\u2019ll wait\u2026no cheating! Here\u2019s the list to check yourself against: Nitrogen Phosphorus Potassium Calcium Magnesium Sulfur Chlorine Copper Magnesium Iron Boron Molybdenum Zinc Carbon Hydrogen Oxygen IN THIS VIDEO \u2192 Full Article: https://growepic.co/3SwXiDP SUPPORT EPIC GARDENING \u2192 Shop: https://growepic.co/shop \u2192 Seeds: https://growepic.co/botanicalinterests LEARN MORE \u2192 All Our Channels: https://growepic.co/youtube \u2192 Blog: https://growepic.co/blog \u2192 Podcast: https://growepic.co/podcasts \u2192 D\"\n   },\n   {\n    \"id\": \"r38\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Is Hydroponic Farming Safe? | Hydroponic vs Soil | Hydroponic Nutrients\",\n    \"text\": \"Here are my overall thoughts on hydroponics farming/gardening. Some questions I try to answer Is it better than soil? Is it really organic? Is it healthy? Does hydroponic food contain more nutrients than food that is grown in organic soil? Science is on the fence technically when it comes to hydroponics and there is a lot of mixed information out there. Is Hydroponics organic? The USDA says yes. What is happening is farmers are up in arms about it because the USDA that hydroponics can technically be called organic. The farmers freaked out because there's no soil and hydroponic gardening actual\"\n   },\n   {\n    \"id\": \"r39\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Essential Nutrients For Plants! Plant Deficiency & Toxicity Guide! (Garden Talk #28)\",\n    \"text\": \"In this episode of Garden Talk, I interview Mark Boutwell. He talks about some of the essential nutrients for plants. He also touches upon what the deficiencies and toxicities look like for those nutrients. What plants do you like to grow? Lettuce, tomatoes, cucumbers, blueberries, blackberries, citrus trees let us know in the comments section below. If you enjoyed this video please click that thumbs up button :) Link to presentation- https://bit.ly/2XC1XKt Part 2- https://www.youtube.com/watch?v=3BbIa_wq50Y Mark\u2019s YouTube channel- https://bit.ly/3swQPKk Mark's website (Discount code: MRGROWIT\"\n   },\n   {\n    \"id\": \"r40\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Problems in Hydroponics - Avoiding 5 Common Mistakes\",\n    \"text\": \"Hydroponics is an excellent way to produce vegetables indoors, but common mistakes can create problems in your Hydroponics system. Download my Free PDF Guide - Quick Start Hydroponics - How to Avoid the 5 Most Common Mistakes - https://greenlivingoffgrid.com/avoiding-the-5-most-common-hydroponic-problems-and-mistakes/ I will teach you how to setup your Hydroponic system so that it avoids the 5 most common mistakes made in Hydroponics.\"\n   },\n   {\n    \"id\": \"r41\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Plant Disease and Nutrient Deficiency Identification\",\n    \"text\": \"This video is a beginners introduction to plant disease and nutrient deficiency identification. This is designed to help the backyard gardener or hydroponic enthusiast understand the basics of plant disease, causes and prevention. Also, we review the most common nutrient deficiencies and how to tell the differences. Included are pictured examples and an explanation of how different nutrients affect a plants health.\"\n   },\n   {\n    \"id\": \"r42\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Hydroponics\",\n    \"text\": \"Hydroponics is a subset of hydroculture, which is a method of growing plants without soil by instead using mineral nutrientsolutions in a water solvent .[1] Terrestrial plants may be grown with only their rootsexposed to the nutritious liquid, or the roots may be physically supported by an inertmedium such as perlite or gravel. The nutrients used in hydroponic systems can come from an array of different sources, including (but not limited to) from fish excrement, duck manure, or purchased chemical fertilisers. Plants commonly grown hydroponically include tomatoes, peppers, cucumbers, lettuces,\"\n   }\n  ]\n },\n {\n  \"node_id\": \"n05\",\n  \"results\": [\n   {\n    \"id\": \"r43\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Hydroponics: Growing Media 101\",\n    \"text\": \"Referenced article: http://www.just4growers.com/stream/growing-media/growing-media-101.aspx A beginner-friendly introduction to grow media for hydroponics. We cover inert growth medium choices such as rockwool / stonewool, grow stones and perlite and other media options such as coconut coir too. We look at how the choice of growing media affects / dictates irrigation strategies\u2014restrictive and non-restrictive growing media.\"\n   },\n   {\n    \"id\": \"r44\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"I Found the Best Grow Medium for Kratky Hydroponics\",\n    \"text\": \"WATCH MY LATEST VIDEO HERE: https://www.youtube.com/watch?v=Vt8yVMWzE_s&list=PLo2KfMqgCDMXkGQAR5DV8TMYEBXItosAD If you\u2019re confused by all the different grow medium recommendations for Kratky hydroponics, this video breaks it all down in a simple, beginner-friendly way. I compare the most common grow mediums, explain their pros and cons, and show why a washed 70% coco coir and 30% perlite mix consistently performs the best. By the end, you\u2019ll know exactly what grow medium to use to get healthier roots, faster growth, and fewer headaches in your Kratky system. #Kratky #HydroponicTips #CocoCoir #\"\n   },\n   {\n    \"id\": \"r45\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Semi-Hydro Tutorial: Grow More Plants With Less Effort\",\n    \"text\": \"I get so many questions about semi-hydroponic growing for houseplants, so I thought it was time I made a dedicated step-by-step video, going through everything you need to know and getting all the facts straight! I love semi-hydro growing so much - it's one of the main \\\"plant parent hacks\\\" that has allowed me to grow my collection so big, whilst remaining manageable. I've tried to cover absolutely everything in this video, but if you've got any questions, leave me a comment and I'll get back to you! ----------------------------- \ud83d\udc9a For BONUS planty content with me (and Joli), feel free to check\"\n   },\n   {\n    \"id\": \"r46\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"PON vs LECA vs PERLITE vs STRATUM || Semi Hydro Media Comparison\",\n    \"text\": \"Come to an Albo Show! https://prettyingreen.com/blogs/news/the-albo-show LECA KIT: https://prettyingreen.com/products/leca-kit PON: https://amzn.to/3iUq7Lo LECA: https://amzn.to/3Hlj87t PERLITE: https://amzn.to/3iReCnO STRATUM: https://amzn.to/3ziU25A I'm Chris, and run a family plant business: https://www.prettyingreen.com/collections/all-plants LECA A+B: https://prettyingreen.com/products/part-a-b-leca-fertilizer?_pos=3&_sid=15c5789d8&_ss=r Aroid Mix: https://prettyingreen.com/products/aroid-potting-mix?_pos=2&_sid=a208c32c0&_ss=r BTi for Gnats: https://prettyingreen.com/products/gnatrol-hal\"\n   },\n   {\n    \"id\": \"r47\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Soil vs Coco Coir vs Silicone: Purple Kohlrabi Microgreens Water Only Test\",\n    \"text\": \"We grew kohlrabi microgreens on soil, coco coir and silicone with water only: coco coir 45.3 g, soil 43.25 g, silicone 30.65 g per tray. Which grow medium works best when you add no fertilizer at all? We compared FoxFarm Ocean Forest potting blend, coco coir, and our reusable silicone grow medium, two trays each, all watered with plain pH balanced water. Soil has a lot of nutrients from its organic material, coco coir is mostly inert with very little, and the silicone is inert with none, so on paper the soil should have had the advantage. This was a mini experiment, so we used small sprouting \"\n   },\n   {\n    \"id\": \"r48\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Growfoam\u00ae plugs. A comparison of substrates for hydroponic growing.\",\n    \"text\": \"Growfoam\u00ae plugs are foam-based substrates and an alternative solution with a multitude of eco-friendly benefits for hobbyists and commercial hydroponic growers. You can learn more in a previous video here: https://www.youtube.com/watch?v=Hq77OEpKb7g But how do they stack up to more common substrates? In this video we cover the differences of Growfoam\u00ae to substrates that you may be more familiar such as hemp, peat plugs, stone wool and coco coir. We take a look at how some substrates can introduce pests or pathogens into the farm. We also look at considerations for: Composting and sustainabilit\"\n   },\n   {\n    \"id\": \"r49\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Which Hydroponic System Should You Choose?\",\n    \"text\": \"Hoocho explains which hydroponic systems suit each type of plant or growing situation. Check out Hoochos Second Channel: All the Gear. No Idea... https://www.youtube.com/channel/UCZ1X1DDLCkAXJG5qfjDO6tg Patreon: https://www.patreon.com/Hoocho Hoochos explores the worlds of Hydroponics, Aquaponics, Permaculture, Homesteading, Fermentation, Technology and DIY Builds to look at the world through a larger lens that can incorporate the best of everything into a rich and rewarding lifestyle. Through self sufficiency we can reduce consumption and increase our hyperlocal household production. --------\"\n   },\n   {\n    \"id\": \"r50\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Choosing the Best Hydroponic System for Growing Strawberries\",\n    \"text\": \"Strawberries are a highly sensitive crop, especially at the root zone, making system selection crucial for a solid and consistent production. In this video, Karla Garcia, technical service specialist and consultant for Hort Americas, explores the best hydroponic systems for strawberries and key factors for growing healthy plants and flavorful fruit. Topics covered include: \u2013 Why strawberries thrive in substrate-based systems with drip irrigation. \u2013 How low nighttime temperatures enhance the sweetness and quality of your strawberries. \u2013 Why strawberries need precise water and nutrient managemen\"\n   },\n   {\n    \"id\": \"r51\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"How Clay Pebbles enhances plant performance | An overview by Greens Hydroponics\",\n    \"text\": \"Clay pebbles [https://greenshorticulture.co.uk/growing-media/clay-pebbles-seramis] are widely used by hydroponic growers worldwide. As an organic, inert, PH stable growing medium, clay pebbles have many advantageous uses in hydro systems. They provide plenty of aeration to the root zone, are great for encouraging healthy root and beneficial bacterial growth, and offer excellent retention and drainage properties. Check out this video to learn more about this great hydroponics [https://greenshorticulture.co.uk/hydroponics] substrate. ----------------------- Don't forget to head over to our websi\"\n   }\n  ]\n }\n]",
     "error": ""
    },
    "at": 16.4
   },
   {
    "kind": "row",
    "data": {
     "row": 11,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_videos",
     "from": 15.0,
     "to": 16.5,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"query\": \"how to mix hydroponic nutrients pH EC monitoring temperature\",\n   \"node_id\": \"n06\"\n  },\n  {\n   \"query\": \"deep water culture ebb and flow drip hydroponic systems explained\",\n   \"node_id\": \"n08\"\n  }\n ]\n}",
     "output": "[\n {\n  \"node_id\": \"n06\",\n  \"results\": [\n   {\n    \"id\": \"r52\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Measuring PH and EC Levels - Nutrient Basics for Dummies! - Indoor Hydroponics\",\n    \"text\": \"Want to grow fresh vegetables and leafy greens indoors all year round? My beginner-friendly hydroponics course will help you get started with simple, affordable growing methods right in your own home. Learn at your own pace with my step-by-step course on Udemy. \ud83d\udc49 https://www.udemy.com/course/indoor-hydroponics-for-beginners/?referralCode=04E6109A52C853682470 \ud83c\udd93Join my NEWSLETTER & Download your FREE COLD CLIMATE GARDENING GUIDES: https://www.gardenersgrowingtogether.com/ggtfreebie \ud83c\udf3f4 Simple Ways to Start Growing Indoors: https://www.gardenersgrowingtogether.com/indoorgrowing -------------------\"\n   },\n   {\n    \"id\": \"r53\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"How To Measure You Nutrients Using A TDS / EC Meter | Understanding Hydroponic Nutrients And Tools\",\n    \"text\": \"Check out my website for free guides and links - https://www.humble-growth.com/ Shop Tower Garden through Humble Growth for MAXIMUM DEALS! Use this link to automatically get $100 off EACH tower you buy PLUS Master Your Tower Garden complete course FREE. ($150 value) https://us.towergarden.com/discount/humble100?redirect=%2F#Humblegrowthhydroponics Tower Garden Buyers Guide 2027 - https://www.humble-growth.com/opt-in-7a009343-95a9-455d-a3b2-4d4b30ec8765 My AC Infinity Affiliate Portal. Shop for 10% off (use code humblegrowth if needed) https://www.acinfinity.com/?ref=HumbleGrowth&utm_campaign=a\"\n   },\n   {\n    \"id\": \"r54\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Optimal Hydroponic pH and EC/PPM: Essential Tips for Beginners\",\n    \"text\": \"Find the accompanying article for this video here: https://www.everythinghydroponics.com/ph-ec-monitoring.html Join our free community of growers and learners: https://www.skool.com/the-hydroponics-community-1895/about More articles and resources on our website: https://www.everythinghydroponics.com/ \u200b Get your FREE Reservoir Card (a printable log sheet with what the numbers mean on the back) by answering 5 short questions (takes only 2 minutes): https://docs.google.com/forms/d/e/1FAIpQLSd-gSjMales-jUyj_7rZQ42LvRyjLsbdfgVUollu9LOiulAvg/viewform\"\n   },\n   {\n    \"id\": \"r55\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"How to Mix a Hydroponic Stock Solution\",\n    \"text\": \"Hoocho shows us How to Mix a Hydroponic Stock Solution Hoochos explores the worlds of Hydroponics, Aquaponics, Permaculture, Homesteading, Fermentation, Technology and DIY Builds to look at the world through a larger lens that can incorporate the best of everything into a rich and rewarding lifestyle. Through self sufficiency we can reduce consumption and increase our hyperlocal household production. ------------------------------------------------------------------------ STL Files are Available on the Hoocho Patreon: https://www.patreon.com/Hoocho ---------------------------------------------\"\n   },\n   {\n    \"id\": \"r56\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"ESP32 Hydroponic System, DIY Hydroponics System using pH Sensor, EC, DS18B20, & A02YYUW Sensor\",\n    \"text\": \"ESP32 Hydroponic System, DIY Hydroponics System using pH Sensor, EC, DS18B20, & A02YYUW Sensor Read the article: https://www.electroniclinic.com/hydroponic-system-using-esp32-ph-sensor-ec-ds18b20-a02yyuw-sensor/ Free online PCB Gerber Viewer and DFM: https://www.nextpcb.com/free-online-gerber-viewer.html Get $30 off on your First High quality PCB https://www.nextpcb.com/free-pcb-prototype Check Free 5 pieces of PCB Assembly here https://www.nextpcb.com/blog/Free-PCB-Assembly Related videos: Hydroponics Version 2: https://youtu.be/N9gn0bLyypY Arduino Hydroponics System: https://youtu.be/rguFezn\"\n   },\n   {\n    \"id\": \"r57\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"How to control pH and EC levels\",\n    \"text\": \"pH and EC (Electrical Conductivity) is a key part of mixing up your nutrients, and it's vital to have them bang on to get the most out of your nutrient solution. In this video, we cover controlling your pH and EC, and the kit needed to do this. Want to learn more about the tools seen in this video? Bluelab Truncheon - https://www.onestopgrowshop.co.uk/products/bluelab-v2-truncheon-cf-ec-ppm-meter Bluelab pH Tester - https://www.onestopgrowshop.co.uk/products/bluelab-ph-pen-digital-ph-tester Vitalink pH Down - https://www.onestopgrowshop.co.uk/products/vitalink-ph-down\"\n   },\n   {\n    \"id\": \"r58\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"The EASIEST way to manage nutrients in hydroponics!\",\n    \"text\": \"Managing nutrients in hydroponics doesn\u2019t have to be complicated. In this video I explain the easiest way to monitor and manage your hydroponic nutrient solution so your plants grow consistently and stay healthy. Instead of constantly guessing or adjusting nutrients blindly, you can rely on a few simple measurements that tell you exactly what\u2019s happening in your system. In this video we cover: \u2022 What EC (electrical conductivity) actually measures \u2022 Why pH matters for nutrient uptake \u2022 How water temperature affects plant growth and oxygen levels \u2022 The simple tools I use to monitor nutrient solu\"\n   },\n   {\n    \"id\": \"r59\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Nutrient and pH Auto-dosers for Hydroponic Gardens - Hydrobuilder.com\",\n    \"text\": \"Hydroponic gardening requires consistent feeding and pH levels to ensure healthy plant growth, but mixing nutrients and manually checking pH can be labor intensive. Auto-dosers solve this issue by constantly monitoring your nutrient solution and delivering nutrients, pH adjusters or both as needed automatically. These systems can be enhanced with computer control, data logging and internet connectivity to fully-automate your garden's feeding schedule and pH maintenance. This video give you an up-close look at the awesome Intellidose system from Autogrow and walks through the benefits. You can \"\n   },\n   {\n    \"id\": \"r60\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"What are pH, EC, TDS, and PPM and How Are They Connected?\",\n    \"text\": \"If you're new to hydroponics and have NO clue what all of the terminology means, this video is for you. Even if you're an intermediate grower and want to know what EC is, what TDS means, which you should use, and how it all connects to pH, make some time to watch this one today. The truth is that EC or electrical conductivity is the purest way to measure your nutrient concentration. TDS or total dissolved solids is a calculation based on EC that meters perform internally. TDS is measured in PPM, or parts per million and the calculation can vary based on the conversion factor. This is why you m\"\n   }\n  ]\n },\n {\n  \"node_id\": \"n08\",\n  \"results\": [\n   {\n    \"id\": \"r61\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"How To Setup a Hydroponic DWC Deep Water Culture System\",\n    \"text\": \"Want more confidence growing indoors? Sign up here \u25ba http://eepurl.com/bHLY6b Get the top recommended DWC Hydroponic System here \u25ba http://bit.ly/1Bi6IXu Subscribe for more! \u25ba http://bit.ly/1vtYAAD It's easy to setup a deep water culture system because it is not tricky but certain details are easy to miss. A deep water culture set up, or DWC, is a hydroponic system that's so easy to put together that people overlook the maintenance. Check out the video and see what it takes to run a deep water culture hydroponic system. No real DWC instructions needed either! Find your grow lights, tents, and s\"\n   },\n   {\n    \"id\": \"r62\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Mastering Hydroponic Drip Systems: Everything You Need to Know\",\n    \"text\": \"Find the accompanying article for this video here: https://www.everythinghydroponics.com/hydroponic-drip-system.html Join our free community of growers and learners: https://www.skool.com/the-hydroponics-community-1895/about More articles and resources on our website: https://www.everythinghydroponics.com/ \u200b Get your FREE Reservoir Card (a printable log sheet with what the numbers mean on the back) by answering 5 short questions (takes only 2 minutes): https://docs.google.com/forms/d/e/1FAIpQLSd-gSjMales-jUyj_7rZQ42LvRyjLsbdfgVUollu9LOiulAvg/viewform\"\n   },\n   {\n    \"id\": \"r63\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Hydroponics Systems side-by-side - Aeroponics vs Drip, Kratky and DWC\",\n    \"text\": \"Join Urban Leaf's Dr. Rob for a review of 4 popular hydroponics systems side by side, and a discussion of the results and lessons learned along the way. Learn more about Urban Leaf here: https://www.geturbanleaf.com/ To replicate this experiment, you will need: ~ Misc. Parts ~ - Plastic Totes: these are large volume / low weight. They'll be much cheaper at Home Depot / Walmart than online. - Net Cups: https://amzn.to/2FmbvQk - Rockwool: https://amzn.to/2FlzhMm - Clay Pebbles: https://amzn.to/2TcolDr - Mechanical Timers: https://amzn.to/2OG5Qny - Lighting Rack: https://amzn.to/2qLjRXK ~ Drip Sy\"\n   },\n   {\n    \"id\": \"r64\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Ebb and Flow Hydroponics Explained!\",\n    \"text\": \"KIT LIST Fastfit Tray 2' x 4' - http://goo.gl/IVqgq1 Duralastics Ebb and Flow Tray 2' x 4' - http://goo.gl/00W0W3 Hydroflow Ebb and Flow Fittings Kit - http://goo.gl/Qw9RVd Eco100 Submersible Pump - http://goo.gl/TkjJDa Botanicare 40 gallon Reservoir + Lid - http://goo.gl/YCjxyA Grodan rockwool grow cubes - http://goo.gl/S0fR6L Mother Earth coco coir - http://goo.gl/afWmZg Mother Earth chunky perlite - http://goo.gl/ILMWkA Gro Pro plastic pots - http://goo.gl/ZrC3Rn Gro Pro fabric pots - http://goo.gl/IiKcDH General Hydroponics Flora Series 3-Part Nutrient System - http://goo.gl/A7Y7Jr Ebb and\"\n   },\n   {\n    \"id\": \"r65\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Ebb and Flow Hydroponics Explained (Flood and Drain)\",\n    \"text\": \"How an ebb and flow (flood and drain) system works: the tray floods, the roots feed, the solution drains back to the reservoir and the roots breathe. Plus the timings, the right growing media, and whether a beginner should start with one. 0:00 What ebb and flow is 0:23 How it works 0:45 Why flood and drain? 1:07 Timing the floods 1:40 Media, pump and cleaning 2:25 Should you start with one? 2:48 Build one Find the accompanying article for this video here: https://www.everythinghydroponics.com/ebb-and-flow-hydroponic-system.html Join our free community of growers and learners: https://www.skool\"\n   },\n   {\n    \"id\": \"r66\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"How to Build a DWC System (and what I did wrong)\",\n    \"text\": \"Here is how our DWC system is constructed. I give you some tips and tricks and what I would do differently. Read about dwc versus NFT at the blog post below. https://greenease.us/blogs/greenease/nft-vs-dwc Support the channel! https://greenease.us/collections/all The best management software for small farms! https://greenease.us/software Pond liners https://www.americover.com/application-category/water-retention-liner/ #hydroponics #hydroponiclettuce #hydroponiclettuce\"\n   },\n   {\n    \"id\": \"r67\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"How to Build a Drip Hydroponic System\",\n    \"text\": \"How to Build a Drip Hydroponic System explains how to set up a system that delivers nutrient solution directly to each plant through controlled dripping. It covers assembling a reservoir, pump, tubing, and drip emitters to create an efficient and scalable setup for consistent plant feeding and healthy growth.\"\n   },\n   {\n    \"id\": \"r68\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Hydroponics 101 | A BEGINNERS GUIDE TO EVERYTHING YOU NEED AND NEED TO KNOW TO GROW PLANTS IN WATER.\",\n    \"text\": \"Check out my website for free guides and links - https://www.humble-growth.com/ Shop Tower Garden through Humble Growth for MAXIMUM DEALS! Use this link to automatically get $100 off EACH tower you buy PLUS Master Your Tower Garden complete course FREE. ($150 value) https://us.towergarden.com/discount/humble100?redirect=%2F#Humblegrowthhydroponics Tower Garden Buyers Guide 2027 - https://www.humble-growth.com/opt-in-7a009343-95a9-455d-a3b2-4d4b30ec8765 My AC Infinity Affiliate Portal. Shop for 10% off (use code humblegrowth if needed) https://www.acinfinity.com/?ref=HumbleGrowth&utm_campaign=a\"\n   },\n   {\n    \"id\": \"r69\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"A Basic Introduction of NFT, DWC Hydroponics and Aeroponics System for Growing Leafy Greens\",\n    \"text\": \"Dive into the world of advanced hydroponic technologies with CityGreens' comprehensive guide on growing leafy greens. This informative video introduces three revolutionary methods: Nutrient Film Technique (NFT), Deep Water Culture (DWC), and Aeroponics. Whether you're a novice or an experienced grower, this video is your gateway to mastering these cutting-edge techniques. Learn about NFT, a highly efficient hydroponic system that ensures a constant flow of nutrients to your plants. Discover DWC, known for its simplicity and effectiveness, especially in scaling up leafy green production. And ex\"\n   }\n  ]\n }\n]",
     "error": ""
    },
    "at": 16.5
   },
   {
    "kind": "row",
    "data": {
     "row": 10,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_articles",
     "from": 15.0,
     "to": 17.2,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n06\",\n   \"query\": \"nutrient solution management hydroponics pH EC mixing dosing\"\n  },\n  {\n   \"query\": \"active hydroponic systems DWC ebb and flow drip irrigation plumbing\",\n   \"node_id\": \"n08\"\n  }\n ]\n}",
     "output": "[\n {\n  \"node_id\": \"n06\",\n  \"results\": [\n   {\n    \"id\": \"r70\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"How to Mix Hydroponic Liquid Nutrient Solution\",\n    \"text\": \"## Step 4: Adjust PH Use the siphon and add 0.5ml of pH down. You want to go slow so you don't over shoot your pH target. GH's website recommends going in 1ml of adjuster increments per gallon of water. After adding the pH adjuster, shake or stir your water and wait five minutes. ## Step 5: Retest the PH of Your Nutrient Solution Image 24: Retest the PH of Your Nutrient Solution Image 25: Retest the PH of Your Nutrient Solution [...] Now you need to retest the pH of your water. You should expect the pH to drop a little when you add your liquid fertilizer but it probably won't be enough as my w\"\n   },\n   {\n    \"id\": \"r71\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"DIY Hydroponics - With Raspberry Pi\",\n    \"text\": \"Electrical Conductivity - EC is a measure of the amount of nutrients in the nutrient solution. An EC meter measures the potential for an electrical current to be transported through water. Plants obviously need nutrients to grow, but the concentration of these nutrients in the water must be finely tuned. For lettuce, an EC of between 0.8-1.2 is ideal for the plant. To adjust the EC, you should add diluted nutrient solution to the main resovoir, until you get the desired reading on your EC [...] In continuous-flow solution culture, also known as the NFT or Nutrient Film Technique, the nutrient \"\n   },\n   {\n    \"id\": \"r72\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"My Indoor DWC Hydroponics System\",\n    \"text\": \"$200 though. Every different plant has its own range of pH values that they grow best in. You should do your own research to see what your own plants need. Generally, the pH of a hydroponics nutrient solution tends to go down over time (gets more acidic). Periodically, you can adjust the pH by adding some \\\"pH down\\\" (usually dilute hydrochloric acid) or \\\"pH up\\\" (usually dilute potassium hydroxide), both chemicals available at any hydroponics store. The ppm of the solution tends to do down over [...] The two main things you want to watch for in your nutrient solution is the pH and the ppm. The p\"\n   },\n   {\n    \"id\": \"r73\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Hydroponics\",\n    \"text\": \"- Unlike soil types, which can vary greatly in their composition, hydroponic solutions are often standardized and require routine maintenance for plant cultivation. Under controlled laboratory conditions hydroponic solutions are periodically pH adjusted to near neutral (pH 6.0) and are aerated with oxygen. Also, water levels must be refilled to account for transpiration losses and nutrient solutions require re-fortification to correct the nutrient imbalances that occur as plants grow and [...] foil, butcher paper, black plastic, or other material to eliminate the effects of negative phototropi\"\n   },\n   {\n    \"id\": \"r74\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Hydoponic Garden - Gravity Feed\",\n    \"text\": \"Mixing nutrient solutions is possible with out any special gear, I do however recommend purchasing and EC ( electro conductivity) meter,(27a) while they will appear expensive to start, they can be very mighty useful when it comes to calculating just how much concentrate is required to make up the optimum EC for a plant type. Additionally they are very good for defining which alterations to make to the fluid in the tray tubes, during for example hot days, and other enviromental changes. [...] Step d) Using the EC meter - check the EC reading to be within the desired range - adding nutrient or w\"\n   },\n   {\n    \"id\": \"r75\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"How to Setup and Run a Hydroponics System : 7 Steps (with Pictures) - Instructables\",\n    \"text\": \"# How to Setup and Run a Hydroponics System. ## Introduction: How to Setup and Run a Hydroponics System. By jonnybo111The Taylor Family Website. About: I am a SPARTAN IV and am currently designing the newest set of mjolnir armour. My family and I have a greenhouse, and each year we usually set up tomatoes and basil, sometimes other veg like Chiles. Big Plastic Pipes long and wide enough to hold plants - we use 4\\\" (100mm) soil pipe. Plastic Net pots (Or ones with lots of holes in for the roots to escape out of). ## Step 2: Monting the Pipes. Either lift them on blocks or mount them with \\\"L\\\" bra\"\n   },\n   {\n    \"id\": \"r76\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Arduino Controlled Smart Hydroponic Modular System : 19 Steps (with Pictures) - Instructables\",\n    \"text\": \"Title: Arduino Controlled Smart Hydroponic Modular System : 19 Steps (with Pictures) - Instructables Hydroponics uses as little as 10% of the water needed for plants grown in dirt, and results in higher yields due to the plants always having the necessary nutrients available to them when they need it. * Arduino MEGA: https://es.aliexpress.com/store/product/Env-o-Lib... * ESP8266 module: https://es.aliexpress.com/store/product/ESP8266-E... * Temperature sensor waterproof: https://es.aliexpress.com/store/product/Origial-W... * Temperature and humidity ambient sensor: https://es.aliexpress.com/st\"\n   },\n   {\n    \"id\": \"r77\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Compact, Cheap, and Expandable Hydroponics System : 4 Steps (with Pictures) - Instructables\",\n    \"text\": \"I chose the screw top Ziploc containers for the reservoirs because they formed an airtight seal but could be easily opened easily when the nutrient solution needed to be changed. When the reservoir is pressurized, the nutrient solution will be forced up into the plant. I wanted the light's height to be easily adjustable so as my plants grew, I could raise the light accordingly. I found a modestly priced 2 foot grow lamp for $27 at a local hydroponics store that provided ample lighting for the plants I was planning on growing. Germinating seeds will not need light while sprouting but once they \"\n   },\n   {\n    \"id\": \"r78\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Pumpless (off Grid) Hydroponics With 5 Gallon Buckets - Instructables\",\n    \"text\": \"Yes, during the heat of the summer you will have to add more nutrient water to your buckets every few days, but for the most part, this is an easy way to garden. * Net pots (get them pretty cheap on Amazon (click here for Amazon search) - 2\\\" or 3\\\" will work well) * Rocks (river rocks, lava rocks etc, but no limestone as it alters water PH) * Plant (what are you going to grow?) * Hole saw for drill the size of your net pot * Water soluble nutrients (You can get any decent water soluble nutrients from Lowe's or you can buy the best, scientifically formulated for this type of hydroponics at Coast\"\n   },\n   {\n    \"id\": \"r79\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"PH DOSING PUMP\",\n    \"text\": \"The goal of the demonstration is to show the maintenance of the pH level of the sample between 8-8.5. In the setup, the sample is in the largest beaker at the center. The pH UP solution is in the left beaker while pH DOWN is in the right. Because the sample amount is small, the UP and DOWN solutions were diluted so that changes in pH level of the sample are not drastic as they are added. Throughout the process, there are a few back and forths in the addition of the pH UP and DOWN solutions [...] and DOWN solutions until the readings stabilize at pH = 8.33 which is within the desired range. [..\"\n   },\n   {\n    \"id\": \"r80\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Deep Water Culture Hydroponics System - No Power Tools Required! : 3 Steps (with Pictures) - Instructables\",\n    \"text\": \"Title: Deep Water Culture Hydroponics System - No Power Tools Required! : 3 Steps (with Pictures) - Instructables # Deep Water Culture Hydroponics System - No Power Tools Required! Deep Water Culture Hydroponics System - No Power Tools Required! *I'd quickly like to say I've entered this into the 'Hand tools only' contest so if you enjoy the Instructable it would be much appreciated if you could vote!*. I'm a keen gardener and a few weeks ago accidentally stumbled across the concept of hydroponics; basically growing plants without soil by providing them with water with all the correct nutrient\"\n   },\n   {\n    \"id\": \"r81\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"IoT Hydroponics - Using Adafruit IO for EC, PH and Temperature Logging : 6 Steps - Instructables\",\n    \"text\": \"Title: IoT Hydroponics - Using Adafruit IO for EC, PH and Temperature Logging : 6 Steps - Instructables # IoT Hydroponics - Using Adafruit IO for EC, PH and Temperature Logging. IoT Hydroponics - Using Adafruit IO for EC, PH and Temperature Logging. IoT Hydroponics - Using Adafruit IO for EC, PH and Temperature Logging. Store and Graph EC/pH/ORP Data with the TICK Stack and NoCAN Platform. This instructable will show how to monitor EC, pH, and temperature of a hydroponics setup and upload the data to Adafruit's IO service. Adafruit IO is free to get started with. ## Step 1: Things You'll Need.\"\n   },\n   {\n    \"id\": \"r82\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Hoagland solution\",\n    \"text\": \"## Components Salts, acids and complex ions to make up the Hoagland hydroponic solution formulations (1) and (2): [...] The Hoagland solution (HS) is a hydroponic nutrient solution that was newly developed by Hoagland and Snyder in 1933, modified by Hoagland and Arnon in 1938, and revised by Arnon in 1950. It is one of the most popular standard solution compositions for growing plants, in the scientific world at least, with more than 21,000 citations listed by Google Scholar. The Hoagland solution provides all essential elements for plant nutrition and is appropriate for supporting normal grow\"\n   },\n   {\n    \"id\": \"r83\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"IoT Hydroponics - Measure EC\",\n    \"text\": \"# IoT Hydroponics - Measure EC Projects ContestsTeachers Sign upLog in Image 1: Autodesk Instructables logo ProjectsContestsTeachers ; I decided to use pin 19 for SDA and pin 23 for SCL. So Connect the ESP32's 3.3v (or whatever the pin may be called on your particular board) to the EC uFire device's 3.3/5v pin, GND to GND, 19 to SDA, and 23 to SCL. Now connect the uFire pH board to the EC board, pin for pin. Your ESP32 board may have a different pin-out than the picture. [...] ## Step 4: The Sketch The sketch for this project is quick and easy. You can find it on the github page. It will also \"\n   },\n   {\n    \"id\": \"r84\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"How to Set Up an Autopot Hydroponics Kit\",\n    \"text\": \"Title: How to Set Up an Autopot Hydroponics Kit ### How to Set Up an Autopot Hydroponics Kit. # How to Set Up an Autopot Hydroponics Kit. Published on September 29th, 2015Image 4: license. Image 5: How to Set Up an Autopot Hydroponics Kit. Image 6: How to Set Up an Autopot Hydroponics Kit. Image 9: How to compost with worms. I started growing with an Autopot kit about 4 months ago and I'm really liking the results that I've been getting. I don't have to change the water often or monitor the system much and the system is completely gravity fed so that means that I can keep it outside and not wo\"\n   },\n   {\n    \"id\": \"r85\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Tomato\",\n    \"text\": \"Greenhouse tomato production in large-acreage commercial greenhouses and owner-operator stand-alone or multiple-bay greenhouses is increasing, providing fruit during those times of the year when field-grown fruit is not readily available. Smaller fruit (cherry and grape), or cluster tomatoes (fruit-on-the-vine) are the fruit of choice for the large commercial greenhouse operators while the beefsteak varieties are the choice of owner-operator growers. Tomatoes are also grown using hydroponics. [...] # Tomato Edible berry - Kingdom: Plantae - Clade: Tracheophytes - Clade: Angiosperms - Clade: Eu\"\n   },\n   {\n    \"id\": \"r86\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Mason Jar Hydroponics\",\n    \"text\": \"## Resources Why publish Get started Help Sitemap Who we are ## Follow @instructables @autodeskedu \u00a9 2026 Autodesk, Inc.|Terms of service|Privacy statement|Privacy settings|Do not sell or share my personal information|Legal notices & trademarks [...] # Mason Jar Hydroponics Projects ContestsTeachers Sign upLog in Image 1: Autodesk Instructables logo ProjectsContestsTeachers []( []( Log InSign Up ## About Instructables is a community for people who are passionate about making. We are supported by Autodesk, a global leader in design and make technology. Autodesk ## Projects Circuits Workshop Des\"\n   },\n   {\n    \"id\": \"r87\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Automated Hydroponics Prototype\",\n    \"text\": \"# Automated Hydroponics Prototype ## About Instructables is a community for people who are passionate about making. We are supported by Autodesk, a global leader in design and make technology. Autodesk ## Projects Circuits Workshop Design Craft Cooking Living Outside Teachers ## Resources Why publish Get started Help Sitemap Who we are ## Follow @instructables @autodeskedu [...] \u00a9 2026 Autodesk, Inc.|Terms of service|Privacy statement|Privacy settings|Do not sell or share my personal information|Legal notices & trademarks ______ Image 1 ## Cookie preferences Your privacy is important to us and\"\n   },\n   {\n    \"id\": \"r88\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Pollination\",\n    \"text\": \"Pollen germination has three stages; hydration, activation and pollen tube emergence. The pollen grain is severely dehydrated so that its mass is reduced, enabling it to be more easily transported from flower to flower. Germination only takes place after rehydration, ensuring that premature germination does not take place in the anther. Hydration allows the plasma membrane of the pollen grain to reform into its normal bilayer organization providing an effective osmotic membrane. Activation [...] ## Process of pollination Pollen grains observed in aeroplankton; of South Europe Decolorized anili\"\n   }\n  ]\n },\n {\n  \"node_id\": \"n08\",\n  \"results\": [\n   {\n    \"id\": \"r89\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"DWC Hydroponics : 4 Steps - Instructables\",\n    \"text\": \"do-able and still a route I would suggest for a system of my size...I would not go any smaller then ~10L for a DWC system. The ebb and flow system works just fine with organics and has far less upkeep...does not grow quite as explosively as DWC but much easier to tend too.Lesson 2 - pH and PPM [...] to \\\"stretch\\\" and is going to be of much use when the peppers go into their bloom cycle. The light is a little overkill for the lettuce, spinach and basil but it keeps the plants short and fat. I have another batch of seedlings slowly sprouting which will fill the empty voids once the lettuce plants\"\n   },\n   {\n    \"id\": \"r90\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Hydroponics\",\n    \"text\": \"### Ebb and flow (flood and drain) sub-irrigation An ebb and flow, or flood and drain, hydroponics system In its simplest form, nutrient-enriched water is pumped into containers with plants in a growing medium such as Expanded clay aggregate At regular intervals, a simple timer causes a pump to fill the containers with nutrient solution, after which the solution drains back down into the reservoir. This keeps the medium regularly flushed with nutrients and air. ### Run-to-waste [...] Hydroponic systems typically fall into two irrigation categories: sub-irrigation systems, where nutrient soluti\"\n   },\n   {\n    \"id\": \"r91\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Backyard Ebb and Flow Hydroponics\",\n    \"text\": \"The following is a list of materials needed to make an ebb and flow (flood and drain) hydroponic system 2 x cat litter boxes, or something similar. 1 large reservoir, I used a 110 litre black (to reduce algae) plastic storage box. 1 x pump, check your pump head to make sure it will work, I am using a 650 litre / hour pump. 1 x digital display plug timer. 4-5 m of 12 mm PVC tubing. 4 x 12 mm to 1/2 inch irrigation elbows. 2 x 12 mm irrigation T pieces. [...] ## Step 6: Completing the Plumbing Image 61: Completing the Plumbing Image 62: Completing the Plumbing Image 63: Completing the Plumbing I\"\n   },\n   {\n    \"id\": \"r92\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"DWC Hydroponics Growing System\",\n    \"text\": \"when you finish with making a hole in the bucket and inserting a pipe into it. Now its time to attach the air stone with the pipe inserted into the bucket. Airstone should stay at the bottom of the bucket for the entire growing session. The main function of the airstone is to make bubbles which make the hydroponic nutrient solution fresh and also increases the moisture level under the net cups. The humid environment is suitable for plant roots to grow big and strong. Plants with strong root [...] Connect the Air pump with another end of the connecting pipe. This pump supplies the fresh oxygen \"\n   },\n   {\n    \"id\": \"r93\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Basic Ebb and Flow a Simple Hydroponic System : 11 Steps (with Pictures) - Instructables\",\n    \"text\": \"Title: Basic Ebb and Flow a Simple Hydroponic System : 11 Steps (with Pictures) - Instructables In this case, I thought of these five-gallon buckets because the plant that I want to grow is a Cherokee Purple Tomato Bush, which can grow well over 6 ft. **\\\\*** A partial parts list because I\u2019m a big believer in adapting to what you have available\u2026 one reason the project took this particular shape is that I had 5 Gallon buckets, the PVC pipe, and the bricks left over from previous jobs. Periodically the solution is pumped into the 5-gallon bucket containing the plant flooding it [ The \\\"Ebb\\\" ] and \"\n   },\n   {\n    \"id\": \"r94\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Ebb and flow hydroponics\",\n    \"text\": \"Ebb and flow systems come on according to the water-holding capacity of the medium in which the roots sit. Highly water-retentive media can require watering only once a day, while others require two to as many as six floodings. The time it takes to flood the roots is not a critical parameter, which means that pumps are often moderate in capacity and can be small for systems sustaining indoor plants. This makes the method popular with amateur and urban gardeners. Gravity acts as drain pump in [...] Ebb and flow hydroponic systems are also quiet, while using less power than other hydroponic syst\"\n   },\n   {\n    \"id\": \"r95\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Drip irrigation\",\n    \"text\": \"Drip irrigation or trickle irrigation is a type of micro-irrigation system that has the potential to save water and nutrients by allowing water to drip slowly to the roots of plants, either from above the soil surface or buried below the surface. The goal is to place water directly into the root zone and minimize evaporation. Drip irrigation systems distribute water through a network of valves, pipes, tubing, and emitters. Depending on how well designed, installed, maintained, and operated it [...] Pulsed irrigation is sometimes used to decrease the amount of water delivered to the plant at an\"\n   },\n   {\n    \"id\": \"r96\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Pulse drip irrigation\",\n    \"text\": \"- Less run off on heavy soils.  \u2026",
     "error": ""
    },
    "at": 17.2
   },
   {
    "kind": "row",
    "data": {
     "row": 14,
     "d": 3,
     "kind": "tool",
     "id": "r3",
     "label": "search_articles",
     "from": 20.3,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"query\": \"Nutrient Film Technique channel design slope flow rate hydroponics\",\n   \"node_id\": \"n10\"\n  },\n  {\n   \"node_id\": \"n15\",\n   \"query\": \"Commercial hydroponics system design facility layout automation biosecurity\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 20.3
   },
   {
    "kind": "row",
    "data": {
     "row": 15,
     "d": 3,
     "kind": "tool",
     "id": "r3",
     "label": "search_videos",
     "from": 20.3,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n10\",\n   \"query\": \"Nutrient Film Technique NFT hydroponics channel slope flow rate\"\n  },\n  {\n   \"query\": \"Commercial hydroponic system design facility layout plumbing sensors\",\n   \"node_id\": \"n15\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 20.3
   },
   {
    "kind": "row",
    "data": {
     "row": 16,
     "d": 3,
     "kind": "tool",
     "id": "r3",
     "label": "search_courses",
     "from": 20.3,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n10\",\n   \"query\": \"hydroponics nutrient film technique\"\n  },\n  {\n   \"query\": \"commercial hydroponics facility design\",\n   \"node_id\": \"n15\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 20.3
   },
   {
    "kind": "row",
    "data": {
     "row": 16,
     "d": 3,
     "kind": "tool",
     "id": "r3",
     "label": "search_courses",
     "from": 20.3,
     "to": 20.5,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n10\",\n   \"query\": \"hydroponics nutrient film technique\"\n  },\n  {\n   \"query\": \"commercial hydroponics facility design\",\n   \"node_id\": \"n15\"\n  }\n ]\n}",
     "output": "[\n {\n  \"node_id\": \"n10\",\n  \"results\": []\n },\n {\n  \"node_id\": \"n15\",\n  \"results\": []\n }\n]",
     "error": ""
    },
    "at": 20.5
   },
   {
    "kind": "row",
    "data": {
     "row": 15,
     "d": 3,
     "kind": "tool",
     "id": "r3",
     "label": "search_videos",
     "from": 20.3,
     "to": 21.0,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n10\",\n   \"query\": \"Nutrient Film Technique NFT hydroponics channel slope flow rate\"\n  },\n  {\n   \"query\": \"Commercial hydroponic system design facility layout plumbing sensors\",\n   \"node_id\": \"n15\"\n  }\n ]\n}",
     "output": "[\n {\n  \"node_id\": \"n10\",\n  \"results\": [\n   {\n    \"id\": \"r101\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"How to Build & Set Up a NFT Hydroponic System\",\n    \"text\": \"Hoocho Builds and Sets Up a Nutrient Film Technique Hydroponic System for NFT Hydroponics #hoocho #nft #hydroponics #system 00:00 - Intro & Discussion 00:37 - What You\u2019ll Need 01:30 - Pumps 02:11 - Reservoir 02:32 - Hole Spacing 03:46 - Drilling Holes 04:06 - Reforming The PVC Ends 05:08 - Running Irrigation Lines 05:56 - Flow Rate Discussion 06:56 - OCD 07:26 - Irrigation & More OCD 08:08 - Slope/Fall Discussion 10:03 - Final Irrigation Design 09:46 - Irrigation Diameter Discussion 10:21 - First System Run 11:50 - Hydroponic Nutrients 12:13 - Rates of Application 12:56 - PH Adjustment 13:50 -\"\n   },\n   {\n    \"id\": \"r102\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"How to Choose the Correct Pump for an NFT Hydroponics System\",\n    \"text\": \"Selecting the correct water pump is essential for a successful NFT hydroponics system. In this tutorial, I'll show you exactly how to calculate the correct pump size for your NFT system. We'll cover pump head, pipe friction, flow rate, pump curves, and work through a complete calculation example so you can confidently choose the right pump for your own setup. Whether you're building your first NFT system or upgrading an existing one, this guide will help you avoid common pump selection mistakes. Chapters 00:00 NFT pump selection 00:43 Understanding pump head 00:58 Pipe friction and flow loss 0\"\n   },\n   {\n    \"id\": \"r103\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Why Your NFT Channel is Killing Your Crops After 15 Meters\",\n    \"text\": \"In commercial NFT hydroponics, channel length dictates crop survival. Many operators run 20 to 30 meters to maximize space, but that is a critical mistake. As nutrient solution travels down the gutter, upstream plants rapidly consume dissolved oxygen and minerals. By the final third of the channel, water is hypoxic and nutrient depleted. Result: severely stunted, yellow growth. THE COMMERCIAL FIX: Keep continuous channel runs UNDER 15 meters or 50 feet for uniformity Maintain longitudinal slope of 2 to 3 PCT \u2014 that is 2 to 3 cm drop per meter \u2014 to prevent pooling as root mats mature Balance fl\"\n   },\n   {\n    \"id\": \"r104\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"How to make cheap Nutrient film technique (NFT) Hydroponic growing system for bigenners 2021\",\n    \"text\": \"Nutrient film technique (NFT) is a circulating hydroponic growing plants with a shallow stream of nutrient solution in growing channels. NFT is one of the most popular techniques for commercially growing leafy greens. in this video you going to learn evrything about nft, diy hydroponic garden at home and you lern how to mix hydroponic fertilizer. Subscribe for more videos: https://www.youtube.com/channel/UCmDa... Follow my Instagram: https://instagram.com/diy_garden_with... Email: (removed) here is the steps: Today I\u2019m going to show you HOW TO BUILD AN NFT GARDEN Let\u2019s get starte\"\n   },\n   {\n    \"id\": \"r105\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Why Most NFT Layouts Fail (And How to Fix Them)\",\n    \"text\": \"In commercial-scale Nutrient Film Technique (NFT) cultivation, crop yield, uniformity, and health are dictated entirely by physical precision and fluid dynamics. Unlike home-scale systems where arbitrary layout choices rarely trigger immediate failure, large-scale systems are highly vulnerable to localized hydraulic stagnation, hypoxia, and localized nutrient depletion. In this technical agritech documentary, we detail the engineering parameters required to design, lay out, and run a commercial flat-bottom NFT channel system. We break down the critical hydraulic laws that prevent crop failure,\"\n   },\n   {\n    \"id\": \"r106\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"How to Build a NFT Hydroponic System\",\n    \"text\": \"BEST hydroponic N.F.T. system https://bit.ly/3iFQoHm How a hydroponic N.F.T. system operates is fairly simple. Nutrient solution is pumped up from the reservoir, usually to a manifold that connects the larger tubing to a number of smaller ones. Each one of these smaller tubes runs nutrient solution to one side of each one of the growing channels/gully's with the plants in it. A thin layer (film) of the nutrient solution flows through each of the channel's with the plants in it to the other side, passing by each plant and wetting the roots on the bottom of the channel as it does. The nutrient s\"\n   },\n   {\n    \"id\": \"r107\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Hidroponia - NFT ( Nutrient Film Technique )\",\n    \"text\": \"Hidroponia - NFT (Nutrient Film Technique) #hidropon\u00eda #nft #cultivoshidrop\u00f3nicos #hidroponia Intstagram: matiasgonzalezweb Facebook: matiasgonzalezweb Linkedin: linkedin.com/in/pablo-mat\u00edas-gonz\u00e1lez-b1760024 Video clase sobre hidropon\u00eda y sistema N.F.T. (nutrient film technique) para entender de que se trata esta t\u00e9cnica de cultivo y aprender a dimensionar nuestro propio proyecto de producci\u00f3n hidrop\u00f3nico para cultivos de hojas (lechuga, r\u00facula, espinaca,etc.). Hidropon\u00eda: Definici\u00f3n, c\u00f3mo se nutren las plantas, concepto de soluci\u00f3n nutritiva, importancia. Tipos de sistemashidrop\u00f3nicos comerc\"\n   },\n   {\n    \"id\": \"r108\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"How to Build an NFT Hydroponic System for Microgreens: 12 Channel DIY\",\n    \"text\": \"We built a 12 channel, six shelf NFT hydroponic system for microgreens from EMT pipe, CropKing channels and a modified pump. Here is the full build. This is a rough first prototype, and CJ walks through it step by step so you can customize it for your own space. At the time of recording, these systems were in our grow space and due to come down in a few weeks, so we filmed how they went together. Nothing here is a precise plan. It is a working overview to copy, improve and make your own. The frame is 3/4 inch EMT pipe cut to length, joined with Maker Pipe connectors and clear single-step PVC g\"\n   }\n  ]\n },\n {\n  \"node_id\": \"n15\",\n  \"results\": [\n   {\n    \"id\": \"r109\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Installing The Hydroponic System\",\n    \"text\": \"In this video, I'm going to show you all of the processes for installing the hydroponic system our company . Assembling Instructions of the hydroponic installation of the company New Green Technologies. Our systems allow you to grow green forage for 7 days, all year round. Our systems for small and large farms. On the acquisition of visit our website at https://www.newgreentech.kz\"\n   }\n  ]\n }\n]",
     "error": ""
    },
    "at": 21.0
   },
   {
    "kind": "row",
    "data": {
     "row": 13,
     "d": 3,
     "kind": "tool",
     "id": "r2",
     "label": "search_papers",
     "from": 15.0,
     "to": 21.4,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"query\": \"nutrient solution management hydroponics\",\n   \"node_id\": \"n06\"\n  },\n  {\n   \"node_id\": \"n08\",\n   \"query\": \"hydroponic systems DWC ebb flow\"\n  }\n ],\n \"hugging_face\": false\n}",
     "output": "[\n {\n  \"node_id\": \"n06\",\n  \"results\": [\n   {\n    \"id\": \"r110\",\n    \"type\": \"paper\",\n    \"source\": \"arxiv.org\",\n    \"title\": \"A Smartphone-Based Method for Assessing Tomato Nutrient Status through Trichome Density Measurement\",\n    \"text\": \"Early detection of fertilizer-induced stress in tomato plants is crucial for optimizing crop yield through timely management interventions. While conventional optical methods struggle to detect fertilizer stress in young leaves, these leaves contain valuable diagnostic information through their microscopic hair-like structures, particularly trichomes, which existing approaches have overlooked. This study introduces a smartphone-based noninvasive technique that leverages mobile computing and digital imaging capabilities to quantify trichome density on young leaves with superior detection latenc\"\n   }\n  ]\n },\n {\n  \"node_id\": \"n08\",\n  \"results\": []\n }\n]",
     "error": ""
    },
    "at": 21.4
   },
   {
    "kind": "row",
    "data": {
     "row": 14,
     "d": 3,
     "kind": "tool",
     "id": "r3",
     "label": "search_articles",
     "from": 20.3,
     "to": 22.1,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"query\": \"Nutrient Film Technique channel design slope flow rate hydroponics\",\n   \"node_id\": \"n10\"\n  },\n  {\n   \"node_id\": \"n15\",\n   \"query\": \"Commercial hydroponics system design facility layout automation biosecurity\"\n  }\n ]\n}",
     "output": "[\n {\n  \"node_id\": \"n10\",\n  \"results\": [\n   {\n    \"id\": \"r111\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Hydroponics\",\n    \"text\": \"The same design characteristics apply to all conventional NFT systems. While slopes along channels of 1:100 have been recommended, in practice it is difficult to build a base for channels that is sufficiently true to enable nutrient films to flow without ponding in locally depressed areas. As a consequence, it is recommended that slopes of 1:30 to 1:40 are used. This allows for minor irregularities in the surface, but, even with these slopes, ponding and water logging may occur. The slope may [...] for plant growth is recirculated in a thin layer past a bare root mat of plants in a watertight \"\n   },\n   {\n    \"id\": \"r112\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Nutrient film technique\",\n    \"text\": \"The same design characteristics apply to all conventional NFT systems. While slopes along channels of 1:100 have been recommended, in practice it can be difficult to build a base for channels that is sufficiently true to enable nutrient films to flow without the occurrence of waterlogging and ponding in locally depressed areas. As a consequence, slopes of 1:30 to 1:40 are sometimes used. This allows for minor irregularities in the surface. The slope may be provided by the floor, or benches or [...] ## Description A properly designed NFT system is based on using the right channel slope, the rig\"\n   },\n   {\n    \"id\": \"r113\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Automated Hydroponic System\",\n    \"text\": \"# Automated Hydroponic System Projects ContestsTeachers Sign upLog in Image 1: Autodesk Instructables logo ProjectsContestsTeachers is recommended. I recommend when designing your N.F.T. systems, that the slope should never be less than 1% (one in 100inch) or greater than 2% (one in 50inch). Consequently, many users of NFT systems in temperate regions worldwide use a 2% slope ## Step 2: System Automation Using Arduino Image 15: System Automation Using Arduino [...] Image 40: Project Functionality View 3 more images The principle of this project that we have three tanks : main tank, nutrients s\"\n   },\n   {\n    \"id\": \"r114\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"JunkyardHydro - a Modular Ebb and Flow DIY Hydroponics System : 15 Steps (with Pictures) - Instructables\",\n    \"text\": \"This hydroponics system involves a shallow, sloped channel system where a thin film of nutrient-rich water continuously flows over the plant roots, providing essential nutrients while allowing oxygen exchange. Wick systems in hydroponics use a passive method where a wick transports nutrient solution from a reservoir to the plant's root zone, ensuring continuous moisture and nutrient supply without the need for pumps or electricity. A benefit of the ebb and flow system is that the drainage tube allows for the water draining back into the reservoir to be oxygenated without the need for an additi\"\n   },\n   {\n    \"id\": \"r115\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"DIY Nutrient Film Technique (NFT) Hydroponic System! : 5 Steps (with Pictures) - Instructables\",\n    \"text\": \"# DIY Nutrient Film Technique (NFT) Hydroponic System! ## Introduction: DIY Nutrient Film Technique (NFT) Hydroponic System! I recently became interested in the topic, and decided to make my own vegetable garden using the Nutrient Film Technique (NFT). It uses a channel of nutrient enriched water flowing past a plant's roots, which feed the plants. ## Step 2: Measuring and Cutting! I wanted 3 inches between each plant, so I measured 3 inches from the end of the gutter, and cut a hole every 6 inches using the hole.This leaves me with a 3 inch gap between each net cup which is what I want! I cut\"\n   },\n   {\n    \"id\": \"r116\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"DIY Outdoor NFT Hydroponics System\",\n    \"text\": \"Title: DIY Outdoor NFT Hydroponics System Image 4: DIY Outdoor NFT Hydroponics System. I am going to share with you my homemade NFT (Nutrient Film Technique) outdoor hydroponics system. I had wanted to start a hydroponics project for some time, and after a bit of research, I decided to go with an NFT system because it has several important features. * Doesn\u2019t do too well with plants that need a lot of support. Since I was interested in growing lettuce and other salad greens, which need little support and have small root systems, two of the three detrimental factors were moot, and long power ou\"\n   },\n   {\n    \"id\": \"r117\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Small NFT Hydroponics System\",\n    \"text\": \"Title: Small NFT Hydroponics System Image 9: How to Sound a Shofar. Hydroponics is a type of agriculture that uses no dirt, and usually results in larger, fuller plants. I recently became interested in the topic, and decided to start my own vegetable garden using the Nutrient Film Technique (NFT). The system that I'm demonstrating here is just one example of infinitely many possibilities. Take my work and use it as inspiration for developing a system that suits you and your needs. Because hydroponics requires a resevoir for water to be drawn from and returned to simultaneously, and I was just \"\n   },\n   {\n    \"id\": \"r118\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Modular Hydroponics System : 20 Steps (with Pictures) - Instructables\",\n    \"text\": \"Title: Modular Hydroponics System : 20 Steps (with Pictures) - Instructables As a part of my \\\"Engineering for the Future\\\" class in school, I was tasked to build a hydroponics system (a gardening technique for growing plants in water without soil). I took inspiration from some of their systems, especially their use of water-cycled PVC piping, to use in my own design. Hydroponics systems use up to **95% less water** than traditional agriculture. My goal for this project was to design a **user-friendly and modular hydroponics system for schools and other educational facilities.** Thus, my design \"\n   },\n   {\n    \"id\": \"r119\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"PVC Hydroponics Unit\",\n    \"text\": \"Title: PVC Hydroponics Unit BTW I haven't stolen this tut, it's just from my blog (chunkyonchia.com) and I thought I'd share here too! This hydro is successful and low cost and high yield. It's a beginners set up. I\u2019ve read in a few places that hydro isn\u2019t natural or healthy, but it seems to me that providing all of the food your plant needs is as natural as it gets. Instead of the roots reaching out on a constant quest for nutrients, they get to spend more time growing up top. We all know I love a good project! I have read that a few set ups cost $100\u2019s, but I knew I could make it for less. I\"\n   },\n   {\n    \"id\": \"r120\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Growing on a Curve : 46 Steps (with Pictures) - Instructables\",\n    \"text\": \"Currently the most popular earth bound method of hydroponics is Nutrient Film Technique (NTF) or drip systems. ... flow rate will be negligible in\"\n   },\n   {\n    \"id\": \"r121\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Hydroponics - at Home and for Beginners : 11 Steps (with Pictures) - Instructables\",\n    \"text\": \"There are many different methods. NFT (nutrient film technique - stream a thin layer of nutrient solution over the roots) is common among professional kits - a long with ebb and flow (temporary flood your root system and allow to drain). The most interesting method involves suspending your plants in mid-air and spraying the root system very frequently (aka aeroponics). Drip systems are also common and has its own advantages. There are MANY methods - all of which do not use dirt ;) [...] When filled to the proper level, my container will be holding about 15 gallons of water. So that requires 15\"\n   },\n   {\n    \"id\": \"r122\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Ebb and flow hydroponics\",\n    \"text\": \"The film of water left around the roots during ebb has a high surface-to-mass ratio, which means that even as the roots absorb oxygen, its high surface area facilitates re-oxygenation, which can sustain the roots as long as their surfaces remain damp. The high oxygen content of water filmed in this way suppresses most harmful lifeforms, keeping the root zones disease free. In other types of hydroponics this function must be performed by cooling the solution to protect it from pythium, a form of [...] as drain pump in some systems, and aeration is accomplished through thin-filming and positive \"\n   },\n   {\n    \"id\": \"r123\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Passive hydroponics\",\n    \"text\": \"Instead an inert porous medium transports water and fertilizer to the roots by capillary action. Water and fertilizer are held in a reservoir and conducted to the roots as necessary, reducing labor and providing a constant supply of water to the roots. In the simplest method, the pot sits in a shallow solution of fertilizer and water or on a capillary mat saturated with nutrient solution. Since routine maintenance is much simplified, passive hydroponics can reduce the labor required to maintain [...] ### Semi-Hydroponics Semi-Hydroponics (Semi-Hydro or S/H) was the first passive hydroponic tec\"\n   },\n   {\n    \"id\": \"r124\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Glossary of agriculture\",\n    \"text\": \"A type of irrigation which relies on long, shallow, parallel channels, known as furrows, dug into the soil along the length of an agricultural field to deliver water to crops planted on the ridges between the furrows. Water is applied to one end of the furrows, which are often aligned in the direction of the field's predominant natural slope, and flows down the furrows by gravity. Furrow irrigation is particularly suited to broadacre row crops such as cotton, maize, and sugarcane. ## G [...] A type of flood irrigation in which a gently sloping field is divided into narrow strips by a series of\"\n   },\n   {\n    \"id\": \"r125\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Plant nursery\",\n    \"text\": \"A good slope for a plant nursery is 1\u20132 degrees. Any more than 5 degrees will make the nursery susceptible to soil erosion. The nursery stock should be planted in rows running across the slopes. If the landscape of the nursery has sections of land where erosion could occur, the nursery needs to come up with a solution such as by using erosion prevention structures like rip rap. Topography impacts nursery design and layout and it is a factor in strategizing what direction to plant rows. It also [...] top 2\\\" of soil in the hole without water. Wait an hour then return to the hole with a measureme\"\n   }\n  ]\n },\n {\n  \"node_id\": \"n15\",\n  \"results\": [\n   {\n    \"id\": \"r126\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Make Your Hydroponics System Fully Automated and View Data Via the Dashboard\",\n    \"text\": \"Title: Make Your Hydroponics System Fully Automated and View Data Via the Dashboard Image 1: Autodesk Instructables logo. ### Make Your Hydroponics System Fully Automated and View Data Via the Dashboard. Image 6: Build a Simple 3D CNC Plotter - Arduino Based 400x400mm. You can find projects such as \\\"How to\\\" and \\\"DIY\\\" on programmable boards such as Arduino, ESP8266, ESP32 and Raspberry Pi on this channel. The projects show both breadboard circuit and printed circuit board (PCB) prototypes. In addition, source codes and all details are shared as open source. This project shows how to control the\"\n   },\n   {\n    \"id\": \"r127\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Hydroponics\",\n    \"text\": \"This method can be set up in various configurations. In its simplest form, a nutrient-and-water solution is manually applied one or more times per day to a container of inert growing media, such as rockwool, perlite, vermiculite, coco fibre, or sand. In a slightly more complex system, it is automated with a delivery pump, a timer and irrigation tubing to deliver nutrient solution with a delivery frequency that is governed by the key parameters of plant size, plant growing stage, climate, [...] A rotary hydroponic garden is a style of commercial hydroponics created within a circular frame which\"\n   },\n   {\n    \"id\": \"r128\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Modular Hydroponics System : 20 Steps (with Pictures) - Instructables\",\n    \"text\": \"Title: Modular Hydroponics System : 20 Steps (with Pictures) - Instructables As a part of my \\\"Engineering for the Future\\\" class in school, I was tasked to build a hydroponics system (a gardening technique for growing plants in water without soil). I took inspiration from some of their systems, especially their use of water-cycled PVC piping, to use in my own design. Hydroponics systems use up to **95% less water** than traditional agriculture. My goal for this project was to design a **user-friendly and modular hydroponics system for schools and other educational facilities.** Thus, my design \"\n   },\n   {\n    \"id\": \"r129\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Dutch Bucket Hydroponics\",\n    \"text\": \"Title: Dutch Bucket Hydroponics Image 1: Autodesk Instructables logo. ### Dutch Bucket Hydroponics. Image 5: Dutch Bucket Hydroponics. This instructable gives details on how to build a Dutch bucket hydroponic system for reasonable inexpensive cost (this system cost me approximately $150). Dutch buckets are a type of dripper hydroponics, and this is a double dutch bucket system (two buckets inside each other). Whilst the double buckets aren't necessary it helps with the end of season cleaning as one bucket can simply be lifted out of the system and cleaned and the rest of the system can stay be\"\n   },\n   {\n    \"id\": \"r130\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Modular Hydroponics System\",\n    \"text\": \"Title: Modular Hydroponics System Image 1: Autodesk Instructables logo. Image 5: Modular Hydroponics System. The inspiration for this project came when I was searching for a DIY hydroponic tower, and I was unsatisfied with all of the results. I wanted a hydroponic tower which was able to be any height, and not require the entire structure to be 3d printed. My design is based on a single 4 inch PVC pipe, using 3d printed cups and cup holders. This design allows me to take advantage of 3d printing for mounting each of the plant cups, without having to waste material, money, and time 3d printing \"\n   },\n   {\n    \"id\": \"r131\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Small NFT Hydroponics System\",\n    \"text\": \"Title: Small NFT Hydroponics System Image 9: How to Sound a Shofar. Hydroponics is a type of agriculture that uses no dirt, and usually results in larger, fuller plants. I recently became interested in the topic, and decided to start my own vegetable garden using the Nutrient Film Technique (NFT). The system that I'm demonstrating here is just one example of infinitely many possibilities. Take my work and use it as inspiration for developing a system that suits you and your needs. Because hydroponics requires a resevoir for water to be drawn from and returned to simultaneously, and I was just \"\n   },\n   {\n    \"id\": \"r132\",\n    \"type\": \"article\",\n    \"source\": \"libretexts.org\",\n    \"title\": \"1.13: Biosecurity - Medicine LibreTexts\",\n    \"text\": \"Practices do not have to be cumbersome, confusing or expensive, but a small investment in time and money can yield big benefits for the farmer, the industry, and for the consumer through improved food quality and safety. Disease Spread Risks What are the chances of introducing disease? The single biggest risk factor in disease is purely mathematical in that the higher number of animals in any facility or on any one site, the greater the chances of disease spread. Other risk factors include: [...] Because hazards and risks vary among species and types of operations, what works for one farm may \"\n   },\n   {\n    \"id\": \"r133\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"AI-driven design automation - Wikipedia\",\n    \"text\": \"Placement is the task of finding the best spots for large circuit blocks, called macros, and smaller standard cells. Reinforcement learning has been famously used for macro placement, where an agent learns how to position blocks to reduce wire length and improve timing[\\\\[12\\\\]](#cite_note-Mirhoseini2021Floorplanning-12) and other examples like the GoodFloorplan method.[\\\\[28\\\\]](#cite_note-Xu2021GoodFloorplan-28) Supervised learning models, including CNNs that treat the layout like a picture, are [...] ### Physical design [edit] Physical design turns a netlist into a physical layout. This layout \"\n   },\n   {\n    \"id\": \"r134\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"DWC Hydroponics Growing System\",\n    \"text\": \"Connect the Air pump with another end of the connecting pipe. This pump supplies the fresh oxygen to the solution which prevents the formation of fungus and bacteria. Roots also need fresh oxygen which they transfer to the plant with the food. [...] when you finish with making a hole in the bucket and inserting a pipe into it. Now its time to attach the air stone with the pipe inserted into the bucket. Airstone should stay at the bottom of the bucket for the entire growing session. The main function of the airstone is to make bubbles which make the hydroponic nutrient solution fresh and also i\"\n   },\n   {\n    \"id\": \"r135\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Compact, Cheap, and Expandable Hydroponics System\",\n    \"text\": \"Title: Compact, Cheap, and Expandable Hydroponics System ### Compact, Cheap, and Expandable Hydroponics System. Image 6: Compact, Cheap, and Expandable Hydroponics System. I know there are a ton of other instructables out there that deal with hydroponics but I wanted mine to fulfill a certain set of specifications. When I sat down to design my new hydroponics system for my apartment I had a few goals in mind. The system had to be **cheap**, since I'm on a college kid on a college budget. The system also had to be **expandable**, just in case I wanted to add some new plants. I really liked the \"\n   },\n   {\n    \"id\": \"r136\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"First Timer Hydroponics: the Raft System\",\n    \"text\": \"Title: First Timer Hydroponics: the Raft System ### First Timer Hydroponics: the Raft System. Image 5: First Timer Hydroponics: the Raft System. For those who don't know First timer Hydroponics serie, please refer to the first I'ble I have written or to the early start of this collection of I'ble about my Urban Garden. **I am a first timer. What is below is the fruit of active readings of books, internet websites and conversations with some very passionate shopkeepers... So please, let me know if I did (or do) something wrong or if you have lessons learned to share ;-)**. In this third I'ble a\"\n   },\n   {\n    \"id\": \"r137\",\n    \"type\": \"article\",\n    \"source\": \"instructables.com\",\n    \"title\": \"Backyard Ebb and Flow Hydroponics\",\n    \"text\": \"The following is a list of materials needed to make an ebb and flow (flood and drain) hydroponic system 2 x cat litter boxes, or something similar. 1 large reservoir, I used a 110 litre black (to reduce algae) plastic storage box. 1 x pump, check your pump head to make sure it will work, I am using a 650 litre / hour pump. 1 x digital display plug timer. 4-5 m of 12 mm PVC tubing. 4 x 12 mm to 1/2 inch irrigation elbows. 2 x 12 mm irrigation T pieces. [...] Image 1 shows the design of  \u2026",
     "error": ""
    },
    "at": 22.1
   },
   {
    "kind": "row",
    "data": {
     "row": 3,
     "d": 2,
     "kind": "agent",
     "id": "r1",
     "label": "Researcher 1",
     "from": 12.8,
     "to": 22.9,
     "detail": "Model calls: 1.8 s, 6.5 s",
     "input": "Your topics:\n- n04: Plant Nutrition. Macro- and micronutrients, how roots take them up, and signs of deficiency or toxicity. Focus: Focus on essential macro- and micronutrients for edible crops, how roots absorb them in water, and practical ways to identify and fix common nutrient deficiencies or toxicities at home. Leave advanced biochemistry of ion channels and complex fertilizer chemistry to Nutrient Solution Management.\n- n05: Hydroponic Growing Media. Physical properties of substrates, inorganic and organic media, and how to choose one. Focus: Focus on comparing common inorganic and organic media suitable for home and small-scale food production, helping the learner choose the right substrate for different setups. Leave advanced irrigation frequency tuning to the active and drip system topics.\n\n---\n\nMapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,\neach linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,\nplus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner\napproves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers\nsearch, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back\nto the lead to be redone.\n\nYou are a researcher. You have some topics of the map below; for each one, find the best learning resources with\nyour search tools and write a short quiz.\n\nThe map: Hydroponics, standard scope, 8 topics.\nThe learner: Someone new to hydroponics who wants to grow food at home and maybe sell a little.\nThey want included: home and small commercial growing.\n\nYou get your topics, each with its id, name, a description the mapper wrote for this learner, and a focus the lead\nwrote for you.\n\n1. In your first turn, call every search tool you need at once, each with all your topics and a short search query\n   per topic: search_articles, search_videos and search_courses for every topic, and search_papers only for topics\n   where research papers suit this learner. Papers are written for experts: keep one only if this learner could\n   follow it, which a beginner almost never can.\n2. Keep up to 6 results per topic, as many good ones as you found, the most useful first and mixing kinds\n   (videos, readings, a course or paper where they fit). Keep a result only if it is in English, on the topic and its\n   focus, at this learner's level, and from a trustworthy source that is safe for them; keep at least one video when\n   a good one was found. Keep a result only by the id a tool gave it (r1, r2, ...). If nothing fits, keep nothing.\n3. Write 5 multiple-choice questions per topic, each with 4 options and exactly one right, a\n   one-sentence explanation that supports the answer, and the id of the kept result it draws on, if any. Test what\n   this learner should understand about the topic, not details of one resource, and don't repeat a question.\n\nThe judge then checks your resources and quizzes, and the topics it flags may be redone. A tool that says a budget\nis used up or a source failed has nothing more to give: carry on with what you have.\n",
     "output": "{\n \"topics\": [\n  {\n   \"node_id\": \"n04\",\n   \"resources\": [\n    {\n     \"result_id\": \"r37\",\n     \"description\": \"Comprehensive video explanation detailing all essential plant nutrients, macronutrients, micronutrients, and how to spot deficiency symptoms.\"\n    },\n    {\n     \"result_id\": \"r2\",\n     \"description\": \"Overview of plant nutrition fundamentals and historical artificial nutrient solutions like Hoagland solution used in soilless culture.\"\n    },\n    {\n     \"result_id\": \"r41\",\n     \"description\": \"Beginner-friendly introduction to identifying plant health issues, focusing on common nutrient deficiencies and visual cues.\"\n    }\n   ],\n   \"questions\": [\n    {\n     \"question\": \"Which of the following elements is classified as a primary macronutrient essential for vigorous vegetative leaf growth in hydroponic crops?\",\n     \"options\": [\n      \"Nitrogen\",\n      \"Zinc\",\n      \"Molybdenum\",\n      \"Boron\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"Nitrogen is a primary macronutrient required in large amounts by plants to build amino acids, proteins, and lush green foliage.\",\n     \"result_id\": \"r37\"\n    },\n    {\n     \"question\": \"What is a common visual symptom of iron deficiency in edible crops grown hydroponically?\",\n     \"options\": [\n      \"Dark purple spots on mature stems\",\n      \"Interveinal chlorosis (yellowing between green veins) in young leaves\",\n      \"Excessive root rot and foul odor\",\n      \"Complete wilting of the entire plant overnight\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Iron is an immobile nutrient within the plant, so its deficiency first appears as interveinal yellowing on new, emerging leaves.\",\n     \"result_id\": \"r41\"\n    },\n    {\n     \"question\": \"How do plant roots primarily take up essential mineral nutrients in a hydroponic setup?\",\n     \"options\": [\n      \"As organic soil microbes breaking down solid matter\",\n      \"As dissolved mineral ions directly from the water-nutrient solution\",\n      \"By absorbing solid fertilizer pellets through root hairs\",\n      \"Through airborne vapor condensation on leaf surfaces\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"In hydroponics, nutrients are dissolved into water where they dissociate into mineral ions that are absorbed directly by the roots.\",\n     \"result_id\": \"r2\"\n    },\n    {\n     \"question\": \"What generally happens when a specific macronutrient vastly exceeds the recommended concentration range in a hydroponic reservoir?\",\n     \"options\": [\n      \"The plant grows twice as fast indefinitely\",\n      \"Nutrient toxicity occurs, potentially causing leaf burn or locked-out uptake of other elements\",\n      \"The water instantly turns into pure oxygen\",\n      \"Nothing changes because plants can regulate unlimited amounts\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Exceeding recommended nutrient ranges leads to toxicity or osmotic imbalances that damage roots and harm overall plant health.\",\n     \"result_id\": \"r2\"\n    },\n    {\n     \"question\": \"Which nutrient category includes elements like iron, manganese, zinc, and boron that plants need in very small quantities?\",\n     \"options\": [\n      \"Macronutrients\",\n      \"Micronutrients\",\n      \"Ballast minerals\",\n      \"Inert buffers\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Micronutrients are vital trace elements that act as essential enzyme cofactors and metabolic boosters, though needed in tiny amounts.\",\n     \"result_id\": \"r37\"\n    }\n   ]\n  },\n  {\n   \"node_id\": \"n05\",\n   \"resources\": [\n    {\n     \"result_id\": \"r43\",\n     \"description\": \"An introduction to growing media for hydroponics comparing popular substrates like rockwool, perlite, and coconut coir.\"\n    },\n    {\n     \"result_id\": \"r44\",\n     \"description\": \"Practical comparison of common grow mediums for home setups, highlighting the benefits of washed coco coir and perlite blends.\"\n    },\n    {\n     \"result_id\": \"r51\",\n     \"description\": \"Overview of expanded clay pebbles as an organic, pH-stable, reusable inert substrate offering excellent aeration and drainage.\"\n    }\n   ],\n   \"questions\": [\n    {\n     \"question\": \"What is the primary function of an inert growing medium in a hydroponic system?\",\n     \"options\": [\n      \"To supply organic compost and animal manure to the roots\",\n      \"To physically support the plant and maintain a balance of moisture and aeration around the roots\",\n      \"To chemically alter the pH of the water permanently\",\n      \"To replace the need for any liquid nutrient solution\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Inert substrates do not provide nutrition; instead, they anchor the plant and hold adequate moisture and air around the root zone.\",\n     \"result_id\": \"r43\"\n    },\n    {\n     \"question\": \"Which growing medium is a popular organic byproduct of the coconut processing industry widely used in home hydroponics?\",\n     \"options\": [\n      \"Expanded clay pellets\",\n      \"Rockwool\",\n      \"Coconut coir\",\n      \"Perlite\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"Coconut coir is an organic medium made from processed coconut husks that retains moisture exceptionally well while providing good aeration.\",\n     \"result_id\": \"r44\"\n    },\n    {\n     \"question\": \"What makes expanded clay pebbles (hydroton) a favored choice for flood-and-drain or top-feed hydroponic systems?\",\n     \"options\": [\n      \"They dissolve completely in water over time to feed the plants\",\n      \"They are heavy, trap zero oxygen, and stay soggy\",\n      \"They are lightweight, pH-stable, reusable, and provide exceptional drainage and root aeration\",\n      \"They attract beneficial soil earthworms\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"Clay pebbles are rigid, inert, and porous balls that do not pack down tightly, ensuring fantastic airflow and drainage for roots.\",\n     \"result_id\": \"r51\"\n    },\n    {\n     \"question\": \"What is a key characteristic of perlite when used as a hydroponic substrate?\",\n     \"options\": [\n      \"It is a very heavy volcanic rock used to anchor large trees\",\n      \"It is a lightweight, expanded volcanic glass that improves aeration and drainage\",\n      \"It is a sticky organic resin that binds roots together\",\n      \"It is completely water-repellent and toxic to plants\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Perlite is popped volcanic glass that is extremely lightweight, inert, and frequently mixed with other substrates to increase aeration.\",\n     \"result_id\": \"r43\"\n    },\n    {\n     \"question\": \"When a home grower chooses a growing medium for a passive system like Kratky or a simple wick setup, what property should they prioritize?\",\n     \"options\": [\n      \"High capillary action or balanced water-holding capacity so moisture reaches upper roots\",\n      \"High electrical conductivity that generates its own electricity\",\n      \"Complete impermeability to water and air\",\n      \"Dark pigmentation that absorbs maximum heat\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"Passive systems rely on the substrate's ability to wick or hold moisture effectively so that plant roots stay adequately hydrated.\",\n     \"result_id\": \"r44\"\n    }\n   ]\n  }\n ]\n}",
     "error": ""
    },
    "at": 22.9
   },
   {
    "kind": "plan",
    "data": {
     "plan": {
      "format_version": 1,
      "graph_id": "71bdacd7-a77d-4916-81cf-6e3a7faf908a",
      "name": "Hydroponics",
      "scope": "standard",
      "updated_at": "2026-12-07T08:01:45Z",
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
        "updated_at": "2026-12-07T08:01:45Z"
       },
       {
        "source_id": "wikipedia.org",
        "name": "Wikipedia",
        "hidden": false,
        "status": "ok",
        "detail": "1 kept",
        "updated_at": "2026-12-07T08:01:45Z"
       },
       {
        "source_id": "instructables.com",
        "name": "Instructables",
        "hidden": false,
        "status": "nothing_found",
        "detail": "0 kept",
        "updated_at": "2026-12-07T08:01:45Z"
       },
       {
        "source_id": "youtube.com",
        "name": "YouTube",
        "hidden": false,
        "status": "ok",
        "detail": "5 kept",
        "updated_at": "2026-12-07T08:01:45Z"
       },
       {
        "source_id": "web",
        "name": "Web search",
        "hidden": false,
        "status": "not_needed",
        "detail": "",
        "updated_at": "2026-12-07T08:01:45Z"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "Plant Nutrition 101: All Plant Nutrients and Deficiencies Explained",
          "url": "https://www.youtube.com/watch?v=QALxEt6OFpc",
          "description": "Comprehensive video explanation detailing all essential plant nutrients, macronutrients, micronutrients, and how to spot deficiency symptoms.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n04-r27",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Plant nutrition",
          "url": "https://en.wikipedia.org/wiki/Plant_nutrition",
          "description": "Overview of plant nutrition fundamentals and historical artificial nutrient solutions like Hoagland solution used in soilless culture.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n04-r28",
          "type": "video",
          "source_id": "youtube.com",
          "name": "Plant Disease and Nutrient Deficiency Identification",
          "url": "https://www.youtube.com/watch?v=VtdAY1VO1N8",
          "description": "Beginner-friendly introduction to identifying plant health issues, focusing on common nutrient deficiencies and visual cues.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         }
        ],
        "questions": [
         {
          "question_id": "n04-q29",
          "question": "Which of the following elements is classified as a primary macronutrient essential for vigorous vegetative leaf growth in hydroponic crops?",
          "options": [
           "Nitrogen",
           "Zinc",
           "Molybdenum",
           "Boron"
          ],
          "answer_index": 0,
          "explanation": "Nitrogen is a primary macronutrient required in large amounts by plants to build amino acids, proteins, and lush green foliage.",
          "resource_id": "n04-r26"
         },
         {
          "question_id": "n04-q30",
          "question": "What is a common visual symptom of iron deficiency in edible crops grown hydroponically?",
          "options": [
           "Dark purple spots on mature stems",
           "Interveinal chlorosis (yellowing between green veins) in young leaves",
           "Excessive root rot and foul odor",
           "Complete wilting of the entire plant overnight"
          ],
          "answer_index": 1,
          "explanation": "Iron is an immobile nutrient within the plant, so its deficiency first appears as interveinal yellowing on new, emerging leaves.",
          "resource_id": "n04-r28"
         },
         {
          "question_id": "n04-q31",
          "question": "How do plant roots primarily take up essential mineral nutrients in a hydroponic setup?",
          "options": [
           "As organic soil microbes breaking down solid matter",
           "As dissolved mineral ions directly from the water-nutrient solution",
           "By absorbing solid fertilizer pellets through root hairs",
           "Through airborne vapor condensation on leaf surfaces"
          ],
          "answer_index": 1,
          "explanation": "In hydroponics, nutrients are dissolved into water where they dissociate into mineral ions that are absorbed directly by the roots.",
          "resource_id": "n04-r27"
         },
         {
          "question_id": "n04-q32",
          "question": "What generally happens when a specific macronutrient vastly exceeds the recommended concentration range in a hydroponic reservoir?",
          "options": [
           "The plant grows twice as fast indefinitely",
           "Nutrient toxicity occurs, potentially causing leaf burn or locked-out uptake of other elements",
           "The water instantly turns into pure oxygen",
           "Nothing changes because plants can regulate unlimited amounts"
          ],
          "answer_index": 1,
          "explanation": "Exceeding recommended nutrient ranges leads to toxicity or osmotic imbalances that damage roots and harm overall plant health.",
          "resource_id": "n04-r27"
         },
         {
          "question_id": "n04-q33",
          "question": "Which nutrient category includes elements like iron, manganese, zinc, and boron that plants need in very small quantities?",
          "options": [
           "Macronutrients",
           "Micronutrients",
           "Ballast minerals",
           "Inert buffers"
          ],
          "answer_index": 1,
          "explanation": "Micronutrients are vital trace elements that act as essential enzyme cofactors and metabolic boosters, though needed in tiny amounts.",
          "resource_id": "n04-r26"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "Hydroponics: Growing Media 101",
          "url": "https://www.youtube.com/watch?v=esWrZp6-K8g",
          "description": "An introduction to growing media for hydroponics comparing popular substrates like rockwool, perlite, and coconut coir.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n05-r35",
          "type": "video",
          "source_id": "youtube.com",
          "name": "I Found the Best Grow Medium for Kratky Hydroponics",
          "url": "https://www.youtube.com/watch?v=xW903nHH_zA",
          "description": "Practical comparison of common grow mediums for home setups, highlighting the benefits of washed coco coir and perlite blends.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n05-r36",
          "type": "video",
          "source_id": "youtube.com",
          "name": "How Clay Pebbles enhances plant performance | An overview by Greens Hydroponics",
          "url": "https://www.youtube.com/watch?v=gkTd3Vbm3LE",
          "description": "Overview of expanded clay pebbles as an organic, pH-stable, reusable inert substrate offering excellent aeration and drainage.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         }
        ],
        "questions": [
         {
          "question_id": "n05-q37",
          "question": "What is the primary function of an inert growing medium in a hydroponic system?",
          "options": [
           "To supply organic compost and animal manure to the roots",
           "To physically support the plant and maintain a balance of moisture and aeration around the roots",
           "To chemically alter the pH of the water permanently",
           "To replace the need for any liquid nutrient solution"
          ],
          "answer_index": 1,
          "explanation": "Inert substrates do not provide nutrition; instead, they anchor the plant and hold adequate moisture and air around the root zone.",
          "resource_id": "n05-r34"
         },
         {
          "question_id": "n05-q38",
          "question": "Which growing medium is a popular organic byproduct of the coconut processing industry widely used in home hydroponics?",
          "options": [
           "Expanded clay pellets",
           "Rockwool",
           "Coconut coir",
           "Perlite"
          ],
          "answer_index": 2,
          "explanation": "Coconut coir is an organic medium made from processed coconut husks that retains moisture exceptionally well while providing good aeration.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q39",
          "question": "What makes expanded clay pebbles (hydroton) a favored choice for flood-and-drain or top-feed hydroponic systems?",
          "options": [
           "They dissolve completely in water over time to feed the plants",
           "They are heavy, trap zero oxygen, and stay soggy",
           "They are lightweight, pH-stable, reusable, and provide exceptional drainage and root aeration",
           "They attract beneficial soil earthworms"
          ],
          "answer_index": 2,
          "explanation": "Clay pebbles are rigid, inert, and porous balls that do not pack down tightly, ensuring fantastic airflow and drainage for roots.",
          "resource_id": "n05-r36"
         },
         {
          "question_id": "n05-q40",
          "question": "What is a key characteristic of perlite when used as a hydroponic substrate?",
          "options": [
           "It is a very heavy volcanic rock used to anchor large trees",
           "It is a lightweight, expanded volcanic glass that improves aeration and drainage",
           "It is a sticky organic resin that binds roots together",
           "It is completely water-repellent and toxic to plants"
          ],
          "answer_index": 1,
          "explanation": "Perlite is popped volcanic glass that is extremely lightweight, inert, and frequently mixed with other substrates to increase aeration.",
          "resource_id": "n05-r34"
         },
         {
          "question_id": "n05-q41",
          "question": "When a home grower chooses a growing medium for a passive system like Kratky or a simple wick setup, what property should they prioritize?",
          "options": [
           "High capillary action or balanced water-holding capacity so moisture reaches upper roots",
           "High electrical conductivity that generates its own electricity",
           "Complete impermeability to water and air",
           "Dark pigmentation that absorbs maximum heat"
          ],
          "answer_index": 0,
          "explanation": "Passive systems rely on the substrate's ability to wick or hold moisture effectively so that plant roots stay adequately hydrated.",
          "resource_id": "n05-r35"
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
    "at": 22.9
   },
   {
    "kind": "row",
    "data": {
     "row": 4,
     "d": 2,
     "kind": "agent",
     "id": "r2",
     "label": "Researcher 2",
     "from": 12.8,
     "to": 27.8,
     "detail": "Model calls: 2.1 s, 6.3 s",
     "input": "Your topics:\n- n06: Nutrient Solution Management. Writing nutrient recipes, mixing and dosing, keeping pH and EC in range, and solution temperature. Focus: Focus on practical steps for mixing nutrient recipes, dosing, and daily monitoring of pH, EC, and temperature for home and small commercial setups. Leave the initial water source purification and basic water chemistry parameters to the prerequisite water chemistry topic.\n- n08: Active Hydroponic Systems. Deep water culture, ebb and flow, drip irrigation, and pump and plumbing basics. Focus: Focus on how Deep Water Culture, Ebb and Flow, and Drip systems operate, including basic pumps and plumbing for home and small commercial scales. Leave specific channel design for NFT and large facility layouts for Commercial System Design.\n\n---\n\nMapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,\neach linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,\nplus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner\napproves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers\nsearch, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back\nto the lead to be redone.\n\nYou are a researcher. You have some topics of the map below; for each one, find the best learning resources with\nyour search tools and write a short quiz.\n\nThe map: Hydroponics, standard scope, 8 topics.\nThe learner: Someone new to hydroponics who wants to grow food at home and maybe sell a little.\nThey want included: home and small commercial growing.\n\nYou get your topics, each with its id, name, a description the mapper wrote for this learner, and a focus the lead\nwrote for you.\n\n1. In your first turn, call every search tool you need at once, each with all your topics and a short search query\n   per topic: search_articles, search_videos and search_courses for every topic, and search_papers only for topics\n   where research papers suit this learner. Papers are written for experts: keep one only if this learner could\n   follow it, which a beginner almost never can.\n2. Keep up to 6 results per topic, as many good ones as you found, the most useful first and mixing kinds\n   (videos, readings, a course or paper where they fit). Keep a result only if it is in English, on the topic and its\n   focus, at this learner's level, and from a trustworthy source that is safe for them; keep at least one video when\n   a good one was found. Keep a result only by the id a tool gave it (r1, r2, ...). If nothing fits, keep nothing.\n3. Write 5 multiple-choice questions per topic, each with 4 options and exactly one right, a\n   one-sentence explanation that supports the answer, and the id of the kept result it draws on, if any. Test what\n   this learner should understand about the topic, not details of one resource, and don't repeat a question.\n\nThe judge then checks your resources and quizzes, and the topics it flags may be redone. A tool that says a budget\nis used up or a source failed has nothing more to give: carry on with what you have.\n",
     "output": "{\n \"topics\": [\n  {\n   \"node_id\": \"n06\",\n   \"resources\": [\n    {\n     \"result_id\": \"r57\",\n     \"description\": \"A clear video walkthrough on using pH and EC meters and adjusters to keep solutions properly tuned.\"\n    },\n    {\n     \"result_id\": \"r70\",\n     \"description\": \"An article detailing practical step-by-step instructions for carefully adjusting pH levels in liquid fertilizer solutions.\"\n    },\n    {\n     \"result_id\": \"r71\",\n     \"description\": \"An overview of Electrical Conductivity (EC) as a measure of nutrient concentration and how to tune it.\"\n    },\n    {\n     \"result_id\": \"r58\",\n     \"description\": \"A beginner-friendly guide explaining nutrient management, monitoring tools, and water temperature.\"\n    }\n   ],\n   \"questions\": [\n    {\n     \"question\": \"What does EC (Electrical Conductivity) measure in a hydroponic nutrient solution?\",\n     \"options\": [\n      \"The total concentration of dissolved nutrient salts\",\n      \"The acidity or alkalinity of the water\",\n      \"The dissolved oxygen concentration in the reservoir\",\n      \"The exact temperature of the solution\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"EC measures the potential for an electrical current to pass through water, which directly indicates the concentration of dissolved mineral nutrients.\",\n     \"result_id\": \"r71\"\n    },\n    {\n     \"question\": \"Why is it important to add pH adjusters in small increments (like drops or fractions of a milliliter)?\",\n     \"options\": [\n      \"To prevent the reservoir water from freezing\",\n      \"To avoid overshooting the target pH range and stressing the plants\",\n      \"To increase the Electrical Conductivity instantly\",\n      \"To ensure the water pump does not clog\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Adding pH up or down too quickly can easily cause dramatic swings, overshooting the ideal range and harming delicate plant roots.\",\n     \"result_id\": \"r70\"\n    },\n    {\n     \"question\": \"Which tool is primarily used to determine if your nutrient concentration is within the proper range?\",\n     \"options\": [\n      \"A digital pH pen\",\n      \"An EC or TDS meter\",\n      \"An infrared thermometer\",\n      \"A hygrometer\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"An EC or TDS meter measures the electrical conductivity, letting growers know if the nutrient solution is too weak or too concentrated.\",\n     \"result_id\": \"r74\"\n    },\n    {\n     \"question\": \"What general trend often happens to the pH of a hydroponic nutrient solution as plants take up nutrients over time?\",\n     \"options\": [\n      \"It consistently remains completely neutral without any change\",\n      \"It tends to drift and often becomes more acidic\",\n      \"It automatically converts into pure water\",\n      \"It turns into an alkaline base immediately\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Hydroponic nutrient solutions often see pH drift over time, frequently dropping and becoming more acidic as plant roots selectively absorb ions.\",\n     \"result_id\": \"r72\"\n    },\n    {\n     \"question\": \"Besides chemical concentrations, why is monitoring solution temperature critical in a hydroponic setup?\",\n     \"options\": [\n      \"Warm water holds less dissolved oxygen, which can suffocate plant roots\",\n      \"Cold water completely stops the water pump from working\",\n      \"Water temperature has zero impact on plant health\",\n      \"Higher temperatures permanently lock the pH at 7.0\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"Warmer water holds significantly less dissolved oxygen, increasing the risk of root rot and other plant health issues.\",\n     \"result_id\": \"r58\"\n    }\n   ]\n  },\n  {\n   \"node_id\": \"n08\",\n   \"resources\": [\n    {\n     \"result_id\": \"r65\",\n     \"description\": \"A comprehensive video explaining how ebb and flow systems operate, including flood cycles and plumbing.\"\n    },\n    {\n     \"result_id\": \"r92\",\n     \"description\": \"An instructional guide detailing the setup of a Deep Water Culture (DWC) system with an air pump and air stone.\"\n    },\n    {\n     \"result_id\": \"r95\",\n     \"description\": \"An overview of drip irrigation mechanics, valves, pipes, and targeted root watering.\"\n    },\n    {\n     \"result_id\": \"r90\",\n     \"description\": \"A summary of sub-irrigation ebb and flow principles using timers and pumps.\"\n    }\n   ],\n   \"questions\": [\n    {\n     \"question\": \"In a Deep Water Culture (DWC) system, why is an air pump and air stone essential?\",\n     \"options\": [\n      \"To continuously push nutrient solution through overhead drip emitters\",\n      \"To supply necessary oxygen directly to the plant roots submerged in the reservoir\",\n      \"To automatically adjust the pH level of the water\",\n      \"To cycle the water back and forth between trays\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Because plant roots are fully submerged in water, an air stone and pump are required to keep the water oxygenated so roots do not suffocate.\",\n     \"result_id\": \"r92\"\n    },\n    {\n     \"question\": \"How does an Ebb and Flow (flood and drain) system typically operate?\",\n     \"options\": [\n      \"Roots are permanently submerged in stagnant water without pumps\",\n      \"Water drips continuously onto the surface 24 hours a day\",\n      \"A timer periodically floods the plant container with nutrient solution before it drains back into the reservoir\",\n      \"Nutrients are turned into an ultrasonic fog without liquid movement\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"An ebb and flow system uses a timer to periodically flood the grow tray, giving roots nutrients and moisture before draining back out for aeration.\",\n     \"result_id\": \"r90\"\n    },\n    {\n     \"question\": \"What is the primary purpose of a drip irrigation hydroponic setup?\",\n     \"options\": [\n      \"To flood entire growing rooms to a depth of two feet\",\n      \"To deliver nutrient solution slowly and directly to the base of each plant via emitters\",\n      \"To submerge plant roots completely without aeration\",\n      \"To vaporize water into thick fog clouds\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Drip irrigation uses a network of tubing and emitters to slowly apply nutrient solution directly to the root zone, minimizing waste.\",\n     \"result_id\": \"r95\"\n    },\n    {\n     \"question\": \"What component is critical in regulating the flood cycles of an Ebb and Flow system?\",\n     \"options\": [\n      \"An adjustable digital plug timer\",\n      \"A high-pressure steam boiler\",\n      \"An ultrasonic fogger disk\",\n      \"A continuous refrigeration unit\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"Timers control when the submersible pump turns on to flood the grow bed and when it turns off to let the solution drain back out.\",\n     \"result_id\": \"r91\"\n    },\n    {\n     \"question\": \"Which active system is generally considered one of the simplest for beginners due to its minimal moving parts beyond an air pump?\",\n     \"options\": [\n      \"Deep Water Culture (DWC)\",\n      \"Commercial Nutrient Film Technique\",\n      \"Advanced multi-tier vertical drip loops\",\n      \"Complex pressurized aquaponic manifolds\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"DWC is popular for beginners because plants sit in net pots suspended over a reservoir with just an air stone, requiring no complex plumbing timers.\",\n     \"result_id\": \"r61\"\n    }\n   ]\n  }\n ]\n}",
     "error": ""
    },
    "at": 27.8
   },
   {
    "kind": "plan",
    "data": {
     "plan": {
      "format_version": 1,
      "graph_id": "71bdacd7-a77d-4916-81cf-6e3a7faf908a",
      "name": "Hydroponics",
      "scope": "standard",
      "updated_at": "2026-12-07T08:01:49Z",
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
        "updated_at": "2026-12-07T08:01:45Z"
       },
       {
        "source_id": "wikipedia.org",
        "name": "Wikipedia",
        "hidden": false,
        "status": "ok",
        "detail": "3 kept",
        "updated_at": "2026-12-07T08:01:49Z"
       },
       {
        "source_id": "instructables.com",
        "name": "Instructables",
        "hidden": false,
        "status": "ok",
        "detail": "3 kept",
        "updated_at": "2026-12-07T08:01:49Z"
       },
       {
        "source_id": "youtube.com",
        "name": "YouTube",
        "hidden": false,
        "status": "ok",
        "detail": "8 kept",
        "updated_at": "2026-12-07T08:01:49Z"
       },
       {
        "source_id": "web",
        "name": "Web search",
        "hidden": false,
        "status": "not_needed",
        "detail": "",
        "updated_at": "2026-12-07T08:01:45Z"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "Plant Nutrition 101: All Plant Nutrients and Deficiencies Explained",
          "url": "https://www.youtube.com/watch?v=QALxEt6OFpc",
          "description": "Comprehensive video explanation detailing all essential plant nutrients, macronutrients, micronutrients, and how to spot deficiency symptoms.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n04-r27",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Plant nutrition",
          "url": "https://en.wikipedia.org/wiki/Plant_nutrition",
          "description": "Overview of plant nutrition fundamentals and historical artificial nutrient solutions like Hoagland solution used in soilless culture.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n04-r28",
          "type": "video",
          "source_id": "youtube.com",
          "name": "Plant Disease and Nutrient Deficiency Identification",
          "url": "https://www.youtube.com/watch?v=VtdAY1VO1N8",
          "description": "Beginner-friendly introduction to identifying plant health issues, focusing on common nutrient deficiencies and visual cues.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         }
        ],
        "questions": [
         {
          "question_id": "n04-q29",
          "question": "Which of the following elements is classified as a primary macronutrient essential for vigorous vegetative leaf growth in hydroponic crops?",
          "options": [
           "Nitrogen",
           "Zinc",
           "Molybdenum",
           "Boron"
          ],
          "answer_index": 0,
          "explanation": "Nitrogen is a primary macronutrient required in large amounts by plants to build amino acids, proteins, and lush green foliage.",
          "resource_id": "n04-r26"
         },
         {
          "question_id": "n04-q30",
          "question": "What is a common visual symptom of iron deficiency in edible crops grown hydroponically?",
          "options": [
           "Dark purple spots on mature stems",
           "Interveinal chlorosis (yellowing between green veins) in young leaves",
           "Excessive root rot and foul odor",
           "Complete wilting of the entire plant overnight"
          ],
          "answer_index": 1,
          "explanation": "Iron is an immobile nutrient within the plant, so its deficiency first appears as interveinal yellowing on new, emerging leaves.",
          "resource_id": "n04-r28"
         },
         {
          "question_id": "n04-q31",
          "question": "How do plant roots primarily take up essential mineral nutrients in a hydroponic setup?",
          "options": [
           "As organic soil microbes breaking down solid matter",
           "As dissolved mineral ions directly from the water-nutrient solution",
           "By absorbing solid fertilizer pellets through root hairs",
           "Through airborne vapor condensation on leaf surfaces"
          ],
          "answer_index": 1,
          "explanation": "In hydroponics, nutrients are dissolved into water where they dissociate into mineral ions that are absorbed directly by the roots.",
          "resource_id": "n04-r27"
         },
         {
          "question_id": "n04-q32",
          "question": "What generally happens when a specific macronutrient vastly exceeds the recommended concentration range in a hydroponic reservoir?",
          "options": [
           "The plant grows twice as fast indefinitely",
           "Nutrient toxicity occurs, potentially causing leaf burn or locked-out uptake of other elements",
           "The water instantly turns into pure oxygen",
           "Nothing changes because plants can regulate unlimited amounts"
          ],
          "answer_index": 1,
          "explanation": "Exceeding recommended nutrient ranges leads to toxicity or osmotic imbalances that damage roots and harm overall plant health.",
          "resource_id": "n04-r27"
         },
         {
          "question_id": "n04-q33",
          "question": "Which nutrient category includes elements like iron, manganese, zinc, and boron that plants need in very small quantities?",
          "options": [
           "Macronutrients",
           "Micronutrients",
           "Ballast minerals",
           "Inert buffers"
          ],
          "answer_index": 1,
          "explanation": "Micronutrients are vital trace elements that act as essential enzyme cofactors and metabolic boosters, though needed in tiny amounts.",
          "resource_id": "n04-r26"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "Hydroponics: Growing Media 101",
          "url": "https://www.youtube.com/watch?v=esWrZp6-K8g",
          "description": "An introduction to growing media for hydroponics comparing popular substrates like rockwool, perlite, and coconut coir.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n05-r35",
          "type": "video",
          "source_id": "youtube.com",
          "name": "I Found the Best Grow Medium for Kratky Hydroponics",
          "url": "https://www.youtube.com/watch?v=xW903nHH_zA",
          "description": "Practical comparison of common grow mediums for home setups, highlighting the benefits of washed coco coir and perlite blends.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n05-r36",
          "type": "video",
          "source_id": "youtube.com",
          "name": "How Clay Pebbles enhances plant performance | An overview by Greens Hydroponics",
          "url": "https://www.youtube.com/watch?v=gkTd3Vbm3LE",
          "description": "Overview of expanded clay pebbles as an organic, pH-stable, reusable inert substrate offering excellent aeration and drainage.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         }
        ],
        "questions": [
         {
          "question_id": "n05-q37",
          "question": "What is the primary function of an inert growing medium in a hydroponic system?",
          "options": [
           "To supply organic compost and animal manure to the roots",
           "To physically support the plant and maintain a balance of moisture and aeration around the roots",
           "To chemically alter the pH of the water permanently",
           "To replace the need for any liquid nutrient solution"
          ],
          "answer_index": 1,
          "explanation": "Inert substrates do not provide nutrition; instead, they anchor the plant and hold adequate moisture and air around the root zone.",
          "resource_id": "n05-r34"
         },
         {
          "question_id": "n05-q38",
          "question": "Which growing medium is a popular organic byproduct of the coconut processing industry widely used in home hydroponics?",
          "options": [
           "Expanded clay pellets",
           "Rockwool",
           "Coconut coir",
           "Perlite"
          ],
          "answer_index": 2,
          "explanation": "Coconut coir is an organic medium made from processed coconut husks that retains moisture exceptionally well while providing good aeration.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q39",
          "question": "What makes expanded clay pebbles (hydroton) a favored choice for flood-and-drain or top-feed hydroponic systems?",
          "options": [
           "They dissolve completely in water over time to feed the plants",
           "They are heavy, trap zero oxygen, and stay soggy",
           "They are lightweight, pH-stable, reusable, and provide exceptional drainage and root aeration",
           "They attract beneficial soil earthworms"
          ],
          "answer_index": 2,
          "explanation": "Clay pebbles are rigid, inert, and porous balls that do not pack down tightly, ensuring fantastic airflow and drainage for roots.",
          "resource_id": "n05-r36"
         },
         {
          "question_id": "n05-q40",
          "question": "What is a key characteristic of perlite when used as a hydroponic substrate?",
          "options": [
           "It is a very heavy volcanic rock used to anchor large trees",
           "It is a lightweight, expanded volcanic glass that improves aeration and drainage",
           "It is a sticky organic resin that binds roots together",
           "It is completely water-repellent and toxic to plants"
          ],
          "answer_index": 1,
          "explanation": "Perlite is popped volcanic glass that is extremely lightweight, inert, and frequently mixed with other substrates to increase aeration.",
          "resource_id": "n05-r34"
         },
         {
          "question_id": "n05-q41",
          "question": "When a home grower chooses a growing medium for a passive system like Kratky or a simple wick setup, what property should they prioritize?",
          "options": [
           "High capillary action or balanced water-holding capacity so moisture reaches upper roots",
           "High electrical conductivity that generates its own electricity",
           "Complete impermeability to water and air",
           "Dark pigmentation that absorbs maximum heat"
          ],
          "answer_index": 0,
          "explanation": "Passive systems rely on the substrate's ability to wick or hold moisture effectively so that plant roots stay adequately hydrated.",
          "resource_id": "n05-r35"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "How to control pH and EC levels",
          "url": "https://www.youtube.com/watch?v=2fVVxxxgNDE",
          "description": "A clear video walkthrough on using pH and EC meters and adjusters to keep solutions properly tuned.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n06-r43",
          "type": "article",
          "source_id": "instructables.com",
          "name": "How to Mix Hydroponic Liquid Nutrient Solution",
          "url": "https://www.instructables.com/How-to-Mix-Hydroponic-Liquid-Nutrient-Solution",
          "description": "An article detailing practical step-by-step instructions for carefully adjusting pH levels in liquid fertilizer solutions.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n06-r44",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DIY Hydroponics - With Raspberry Pi",
          "url": "https://www.instructables.com/DIY-Hydroponics-With-Raspberry-Pi",
          "description": "An overview of Electrical Conductivity (EC) as a measure of nutrient concentration and how to tune it.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n06-r45",
          "type": "video",
          "source_id": "youtube.com",
          "name": "The EASIEST way to manage nutrients in hydroponics!",
          "url": "https://www.youtube.com/watch?v=TUMEA2BuKI8",
          "description": "A beginner-friendly guide explaining nutrient management, monitoring tools, and water temperature.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         }
        ],
        "questions": [
         {
          "question_id": "n06-q46",
          "question": "What does EC (Electrical Conductivity) measure in a hydroponic nutrient solution?",
          "options": [
           "The total concentration of dissolved nutrient salts",
           "The acidity or alkalinity of the water",
           "The dissolved oxygen concentration in the reservoir",
           "The exact temperature of the solution"
          ],
          "answer_index": 0,
          "explanation": "EC measures the potential for an electrical current to pass through water, which directly indicates the concentration of dissolved mineral nutrients.",
          "resource_id": "n06-r44"
         },
         {
          "question_id": "n06-q47",
          "question": "Why is it important to add pH adjusters in small increments (like drops or fractions of a milliliter)?",
          "options": [
           "To prevent the reservoir water from freezing",
           "To avoid overshooting the target pH range and stressing the plants",
           "To increase the Electrical Conductivity instantly",
           "To ensure the water pump does not clog"
          ],
          "answer_index": 1,
          "explanation": "Adding pH up or down too quickly can easily cause dramatic swings, overshooting the ideal range and harming delicate plant roots.",
          "resource_id": "n06-r43"
         },
         {
          "question_id": "n06-q48",
          "question": "Which tool is primarily used to determine if your nutrient concentration is within the proper range?",
          "options": [
           "A digital pH pen",
           "An EC or TDS meter",
           "An infrared thermometer",
           "A hygrometer"
          ],
          "answer_index": 1,
          "explanation": "An EC or TDS meter measures the electrical conductivity, letting growers know if the nutrient solution is too weak or too concentrated.",
          "resource_id": null
         },
         {
          "question_id": "n06-q49",
          "question": "What general trend often happens to the pH of a hydroponic nutrient solution as plants take up nutrients over time?",
          "options": [
           "It consistently remains completely neutral without any change",
           "It tends to drift and often becomes more acidic",
           "It automatically converts into pure water",
           "It turns into an alkaline base immediately"
          ],
          "answer_index": 1,
          "explanation": "Hydroponic nutrient solutions often see pH drift over time, frequently dropping and becoming more acidic as plant roots selectively absorb ions.",
          "resource_id": null
         },
         {
          "question_id": "n06-q50",
          "question": "Besides chemical concentrations, why is monitoring solution temperature critical in a hydroponic setup?",
          "options": [
           "Warm water holds less dissolved oxygen, which can suffocate plant roots",
           "Cold water completely stops the water pump from working",
           "Water temperature has zero impact on plant health",
           "Higher temperatures permanently lock the pH at 7.0"
          ],
          "answer_index": 0,
          "explanation": "Warmer water holds significantly less dissolved oxygen, increasing the risk of root rot and other plant health issues.",
          "resource_id": "n06-r45"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "Ebb and Flow Hydroponics Explained (Flood and Drain)",
          "url": "https://www.youtube.com/watch?v=iQOU-nK1crQ",
          "description": "A comprehensive video explaining how ebb and flow systems operate, including flood cycles and plumbing.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n08-r52",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DWC Hydroponics Growing System",
          "url": "https://www.instructables.com/DWC-Hydroponics-Growing-System",
          "description": "An instructional guide detailing the setup of a Deep Water Culture (DWC) system with an air pump and air stone.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n08-r53",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Drip irrigation",
          "url": "https://en.wikipedia.org/wiki/Drip_irrigation",
          "description": "An overview of drip irrigation mechanics, valves, pipes, and targeted root watering.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n08-r54",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "A summary of sub-irrigation ebb and flow principles using timers and pumps.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         }
        ],
        "questions": [
         {
          "question_id": "n08-q55",
          "question": "In a Deep Water Culture (DWC) system, why is an air pump and air stone essential?",
          "options": [
           "To continuously push nutrient solution through overhead drip emitters",
           "To supply necessary oxygen directly to the plant roots submerged in the reservoir",
           "To automatically adjust the pH level of the water",
           "To cycle the water back and forth between trays"
          ],
          "answer_index": 1,
          "explanation": "Because plant roots are fully submerged in water, an air stone and pump are required to keep the water oxygenated so roots do not suffocate.",
          "resource_id": "n08-r52"
         },
         {
          "question_id": "n08-q56",
          "question": "How does an Ebb and Flow (flood and drain) system typically operate?",
          "options": [
           "Roots are permanently submerged in stagnant water without pumps",
           "Water drips continuously onto the surface 24 hours a day",
           "A timer periodically floods the plant container with nutrient solution before it drains back into the reservoir",
           "Nutrients are turned into an ultrasonic fog without liquid movement"
          ],
          "answer_index": 2,
          "explanation": "An ebb and flow system uses a timer to periodically flood the grow tray, giving roots nutrients and moisture before draining back out for aeration.",
          "resource_id": "n08-r54"
         },
         {
          "question_id": "n08-q57",
          "question": "What is the primary purpose of a drip irrigation hydroponic setup?",
          "options": [
           "To flood entire growing rooms to a depth of two feet",
           "To deliver nutrient solution slowly and directly to the base of each plant via emitters",
           "To submerge plant roots completely without aeration",
           "To vaporize water into thick fog clouds"
          ],
          "answer_index": 1,
          "explanation": "Drip irrigation uses a network of tubing and emitters to slowly apply nutrient solution directly to the root zone, minimizing waste.",
          "resource_id": "n08-r53"
         },
         {
          "question_id": "n08-q58",
          "question": "What component is critical in regulating the flood cycles of an Ebb and Flow system?",
          "options": [
           "An adjustable digital plug timer",
           "A high-pressure steam boiler",
           "An ultrasonic fogger disk",
           "A continuous refrigeration unit"
          ],
          "answer_index": 0,
          "explanation": "Timers control when the submersible pump turns on to flood the grow bed and when it turns off to let the solution drain back out.",
          "resource_id": null
         },
         {
          "question_id": "n08-q59",
          "question": "Which active system is generally considered one of the simplest for beginners due to its minimal moving parts beyond an air pump?",
          "options": [
           "Deep Water Culture (DWC)",
           "Commercial Nutrient Film Technique",
           "Advanced multi-tier vertical drip loops",
           "Complex pressurized aquaponic manifolds"
          ],
          "answer_index": 0,
          "explanation": "DWC is popular for beginners because plants sit in net pots suspended over a reservoir with just an air stone, requiring no complex plumbing timers.",
          "resource_id": null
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
    "at": 27.8
   },
   {
    "kind": "row",
    "data": {
     "row": 5,
     "d": 2,
     "kind": "agent",
     "id": "r3",
     "label": "Researcher 3",
     "from": 12.8,
     "to": 28.6,
     "detail": "Model calls: 7.5 s, 6.5 s",
     "input": "Your topics:\n- n10: Nutrient Film Technique. Channel design and slope, flow rate, root mat management, and recirculation. Focus: Focus on the practical mechanics of Nutrient Film Technique channels, slopes, flow rates, and recirculation tailored for reliable food production. Leave general pump sizing and basic active system types to Active Hydroponic Systems.\n- n15: Commercial System Design. Facility layout, plumbing and manifolds, automation and sensors, and biosecurity. Focus: Focus on scaling up from home growing to a small commercial facility, covering efficient layout, manifolds, basic automation, sensors, and biosecurity practices. Leave individual system mechanics and nutrient mixing details to the specific preceding system and solution topics.\n\n---\n\nMapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,\neach linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,\nplus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner\napproves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers\nsearch, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back\nto the lead to be redone.\n\nYou are a researcher. You have some topics of the map below; for each one, find the best learning resources with\nyour search tools and write a short quiz.\n\nThe map: Hydroponics, standard scope, 8 topics.\nThe learner: Someone new to hydroponics who wants to grow food at home and maybe sell a little.\nThey want included: home and small commercial growing.\n\nYou get your topics, each with its id, name, a description the mapper wrote for this learner, and a focus the lead\nwrote for you.\n\n1. In your first turn, call every search tool you need at once, each with all your topics and a short search query\n   per topic: search_articles, search_videos and search_courses for every topic, and search_papers only for topics\n   where research papers suit this learner. Papers are written for experts: keep one only if this learner could\n   follow it, which a beginner almost never can.\n2. Keep up to 6 results per topic, as many good ones as you found, the most useful first and mixing kinds\n   (videos, readings, a course or paper where they fit). Keep a result only if it is in English, on the topic and its\n   focus, at this learner's level, and from a trustworthy source that is safe for them; keep at least one video when\n   a good one was found. Keep a result only by the id a tool gave it (r1, r2, ...). If nothing fits, keep nothing.\n3. Write 5 multiple-choice questions per topic, each with 4 options and exactly one right, a\n   one-sentence explanation that supports the answer, and the id of the kept result it draws on, if any. Test what\n   this learner should understand about the topic, not details of one resource, and don't repeat a question.\n\nThe judge then checks your resources and quizzes, and the topics it flags may be redone. A tool that says a budget\nis used up or a source failed has nothing more to give: carry on with what you have.\n",
     "output": "{\n \"topics\": [\n  {\n   \"node_id\": \"n10\",\n   \"resources\": [\n    {\n     \"result_id\": \"r101\",\n     \"description\": \"A comprehensive guide on building and setting up an NFT hydroponic system, focusing on channel setup, flow rates, and irrigation.\"\n    },\n    {\n     \"result_id\": \"r103\",\n     \"description\": \"An instructional overview explaining channel lengths, slopes, and oxygenation management for optimal crop growth in NFT systems.\"\n    },\n    {\n     \"result_id\": \"r111\",\n     \"description\": \"An overview of Nutrient Film Technique characteristics, including channel slopes and thin-film recirculation over bare root mats.\"\n    }\n   ],\n   \"questions\": [\n    {\n     \"question\": \"What is the recommended longitudinal channel slope range for conventional NFT systems to prevent waterlogging and ponding?\",\n     \"options\": [\n      \"1:100 to 1:200\",\n      \"1:30 to 1:40 (or roughly 1% to 2%)\",\n      \"1:5 to 1:10\",\n      \"No slope is needed\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Slopes of 1:30 to 1:40 accommodate minor surface irregularities and prevent nutrient solution from ponding in depressed channel areas.\",\n     \"result_id\": \"r111\"\n    },\n    {\n     \"question\": \"Why is keeping continuous NFT channel runs under 15 meters (50 feet) often recommended in commercial setups?\",\n     \"options\": [\n      \"To prevent the pipes from melting\",\n      \"To ensure nutrient solution does not become depleted of dissolved oxygen and minerals by downstream plants\",\n      \"To allow the pump to run without electricity\",\n      \"To increase the weight of the channels\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"As nutrient solution travels down long channels, upstream plants consume dissolved oxygen and nutrients, leading to hypoxic conditions and stunted growth further down the line.\",\n     \"result_id\": \"r103\"\n    },\n    {\n     \"question\": \"What kind of root contact does the Nutrient Film Technique rely on?\",\n     \"options\": [\n      \"Roots fully submerged in deep stagnant water\",\n      \"Roots embedded completely in heavy garden soil\",\n      \"A bare root mat bathed by a continuous, shallow stream of nutrient solution\",\n      \"Completely dry roots misted once a week\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"NFT involves a shallow stream or film of nutrient-rich water flowing past a bare root mat, allowing simultaneous root hydration and oxygen exchange.\",\n     \"result_id\": \"r111\"\n    },\n    {\n     \"question\": \"How is the recirculating nature of an NFT system typically structured?\",\n     \"options\": [\n      \"Water flows once through the channels and is discarded into the sewer\",\n      \"Nutrient solution is pumped from a reservoir through the channels and drained back down to the reservoir in a closed loop\",\n      \"Water is boiled and evaporated onto the leaves\",\n      \"Nutrient solution remains stationary in a sealed bucket with no movement\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"NFT is a recirculating system where solution is pumped from a main reservoir, flows through the growing channels, and returns to the reservoir.\",\n     \"result_id\": \"r101\"\n    },\n    {\n     \"question\": \"What is a primary consequence of improper flow rate regulation or flat channel design in an NFT system?\",\n     \"options\": [\n      \"Rapid plant maturation and doubled yields\",\n      \"Increased root rot, local pooling, and oxygen starvation\",\n      \"Complete elimination of pests\",\n      \"Excessive cooling of the nutrient solution\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Without proper flow rates and slope, water pools in depressed areas, leading to waterlogging, root suffocation, and plant stress.\",\n     \"result_id\": \"r111\"\n    }\n   ]\n  },\n  {\n   \"node_id\": \"n15\",\n   \"resources\": [\n    {\n     \"result_id\": \"r132\",\n     \"description\": \"An introduction to biosecurity practices and risk factors for preventing disease spread in agricultural and growing facilities.\"\n    },\n    {\n     \"result_id\": \"r109\",\n     \"description\": \"An overview showing commercial hydroponic installation processes, plumbing layouts, and farm-scale structures.\"\n    }\n   ],\n   \"questions\": [\n    {\n     \"question\": \"When scaling up from a home setup to a small commercial hydroponic facility, why is facility layout optimization critical?\",\n     \"options\": [\n      \"It ensures efficient workflow, easy maintenance, and maximum space utilization for crops\",\n      \"It eliminates the need for any water pumps\",\n      \"It allows plants to grow without any nutrient solution\",\n      \"It completely removes the need for lighting\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"An efficient facility layout streamlines daily operations, harvesting, cleaning, and material transport, which are vital for commercial viability.\",\n     \"result_id\": \"r109\"\n    },\n    {\n     \"question\": \"What is the primary role of plumbing manifolds in a commercial hydroponic system?\",\n     \"options\": [\n      \"To decorate the walls of the greenhouse\",\n      \"To distribute nutrient solution evenly from a main supply line to multiple individual growing channels or rows\",\n      \"To mix concentrated dry fertilizer automatically\",\n      \"To heat the greenhouse air during winter\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Manifolds split a single main water line into multiple controlled outlets to supply uniform flow across numerous growing lines.\",\n     \"result_id\": \"r109\"\n    },\n    {\n     \"question\": \"How do sensors and basic automation benefit a commercial hydroponic operation?\",\n     \"options\": [\n      \"They allow the grower to ignore the facility for months at a time\",\n      \"They continuously monitor key parameters like pH, EC, and water levels, enabling prompt automated or manual corrections\",\n      \"They replace the need for seeds\",\n      \"They increase the humidity to 100% permanently\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Sensors provide real-time data on critical solution parameters, helping prevent crop failure due to sudden nutrient or pH imbalances.\",\n     \"result_id\": \"r126\"\n    },\n    {\n     \"question\": \"What is a major biosecurity risk factor when scaling up an agricultural or hydroponic facility?\",\n     \"options\": [\n      \"Having too few plants in the facility\",\n      \"The higher number and concentration of plants/production volume, which can accelerate disease spread if pathogens enter\",\n      \"Using plastic pipes instead of metal ones\",\n      \"Installing LED grow lights\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Higher density and scale increase the mathematical risk and transmission speed of pathogens throughout the facility if biosecurity fails.\",\n     \"result_id\": \"r132\"\n    },\n    {\n     \"question\": \"Which of the following is an effective biosecurity practice for a commercial growing facility?\",\n     \"options\": [\n      \"Allowing unrestricted visitor access to all growing areas without sanitation\",\n      \"Restricting entry, sanitizing equipment, and quarantining new plant material to prevent pathogen introduction\",\n      \"Using untreated pond water directly in all systems\",\n      \"Leaving harvest waste piled up near the intakes\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Controlling access, cleaning tools, and managing incoming materials are foundational biosecurity measures to safeguard crops from disease.\",\n     \"result_id\": \"r132\"\n    }\n   ]\n  }\n ]\n}",
     "error": ""
    },
    "at": 28.6
   },
   {
    "kind": "plan",
    "data": {
     "plan": {
      "format_version": 1,
      "graph_id": "71bdacd7-a77d-4916-81cf-6e3a7faf908a",
      "name": "Hydroponics",
      "scope": "standard",
      "updated_at": "2026-12-07T08:01:50Z",
      "next_number": 75,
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
        "updated_at": "2026-12-07T08:01:45Z"
       },
       {
        "source_id": "wikipedia.org",
        "name": "Wikipedia",
        "hidden": false,
        "status": "ok",
        "detail": "4 kept",
        "updated_at": "2026-12-07T08:01:50Z"
       },
       {
        "source_id": "instructables.com",
        "name": "Instructables",
        "hidden": false,
        "status": "ok",
        "detail": "3 kept",
        "updated_at": "2026-12-07T08:01:49Z"
       },
       {
        "source_id": "youtube.com",
        "name": "YouTube",
        "hidden": false,
        "status": "ok",
        "detail": "11 kept",
        "updated_at": "2026-12-07T08:01:50Z"
       },
       {
        "source_id": "web",
        "name": "Web search",
        "hidden": false,
        "status": "not_needed",
        "detail": "",
        "updated_at": "2026-12-07T08:01:45Z"
       },
       {
        "source_id": "libretexts.org",
        "name": "LibreTexts",
        "hidden": false,
        "status": "ok",
        "detail": "1 kept",
        "updated_at": "2026-12-07T08:01:50Z"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "Plant Nutrition 101: All Plant Nutrients and Deficiencies Explained",
          "url": "https://www.youtube.com/watch?v=QALxEt6OFpc",
          "description": "Comprehensive video explanation detailing all essential plant nutrients, macronutrients, micronutrients, and how to spot deficiency symptoms.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n04-r27",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Plant nutrition",
          "url": "https://en.wikipedia.org/wiki/Plant_nutrition",
          "description": "Overview of plant nutrition fundamentals and historical artificial nutrient solutions like Hoagland solution used in soilless culture.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n04-r28",
          "type": "video",
          "source_id": "youtube.com",
          "name": "Plant Disease and Nutrient Deficiency Identification",
          "url": "https://www.youtube.com/watch?v=VtdAY1VO1N8",
          "description": "Beginner-friendly introduction to identifying plant health issues, focusing on common nutrient deficiencies and visual cues.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         }
        ],
        "questions": [
         {
          "question_id": "n04-q29",
          "question": "Which of the following elements is classified as a primary macronutrient essential for vigorous vegetative leaf growth in hydroponic crops?",
          "options": [
           "Nitrogen",
           "Zinc",
           "Molybdenum",
           "Boron"
          ],
          "answer_index": 0,
          "explanation": "Nitrogen is a primary macronutrient required in large amounts by plants to build amino acids, proteins, and lush green foliage.",
          "resource_id": "n04-r26"
         },
         {
          "question_id": "n04-q30",
          "question": "What is a common visual symptom of iron deficiency in edible crops grown hydroponically?",
          "options": [
           "Dark purple spots on mature stems",
           "Interveinal chlorosis (yellowing between green veins) in young leaves",
           "Excessive root rot and foul odor",
           "Complete wilting of the entire plant overnight"
          ],
          "answer_index": 1,
          "explanation": "Iron is an immobile nutrient within the plant, so its deficiency first appears as interveinal yellowing on new, emerging leaves.",
          "resource_id": "n04-r28"
         },
         {
          "question_id": "n04-q31",
          "question": "How do plant roots primarily take up essential mineral nutrients in a hydroponic setup?",
          "options": [
           "As organic soil microbes breaking down solid matter",
           "As dissolved mineral ions directly from the water-nutrient solution",
           "By absorbing solid fertilizer pellets through root hairs",
           "Through airborne vapor condensation on leaf surfaces"
          ],
          "answer_index": 1,
          "explanation": "In hydroponics, nutrients are dissolved into water where they dissociate into mineral ions that are absorbed directly by the roots.",
          "resource_id": "n04-r27"
         },
         {
          "question_id": "n04-q32",
          "question": "What generally happens when a specific macronutrient vastly exceeds the recommended concentration range in a hydroponic reservoir?",
          "options": [
           "The plant grows twice as fast indefinitely",
           "Nutrient toxicity occurs, potentially causing leaf burn or locked-out uptake of other elements",
           "The water instantly turns into pure oxygen",
           "Nothing changes because plants can regulate unlimited amounts"
          ],
          "answer_index": 1,
          "explanation": "Exceeding recommended nutrient ranges leads to toxicity or osmotic imbalances that damage roots and harm overall plant health.",
          "resource_id": "n04-r27"
         },
         {
          "question_id": "n04-q33",
          "question": "Which nutrient category includes elements like iron, manganese, zinc, and boron that plants need in very small quantities?",
          "options": [
           "Macronutrients",
           "Micronutrients",
           "Ballast minerals",
           "Inert buffers"
          ],
          "answer_index": 1,
          "explanation": "Micronutrients are vital trace elements that act as essential enzyme cofactors and metabolic boosters, though needed in tiny amounts.",
          "resource_id": "n04-r26"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "Hydroponics: Growing Media 101",
          "url": "https://www.youtube.com/watch?v=esWrZp6-K8g",
          "description": "An introduction to growing media for hydroponics comparing popular substrates like rockwool, perlite, and coconut coir.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n05-r35",
          "type": "video",
          "source_id": "youtube.com",
          "name": "I Found the Best Grow Medium for Kratky Hydroponics",
          "url": "https://www.youtube.com/watch?v=xW903nHH_zA",
          "description": "Practical comparison of common grow mediums for home setups, highlighting the benefits of washed coco coir and perlite blends.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n05-r36",
          "type": "video",
          "source_id": "youtube.com",
          "name": "How Clay Pebbles enhances plant performance | An overview by Greens Hydroponics",
          "url": "https://www.youtube.com/watch?v=gkTd3Vbm3LE",
          "description": "Overview of expanded clay pebbles as an organic, pH-stable, reusable inert substrate offering excellent aeration and drainage.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         }
        ],
        "questions": [
         {
          "question_id": "n05-q37",
          "question": "What is the primary function of an inert growing medium in a hydroponic system?",
          "options": [
           "To supply organic compost and animal manure to the roots",
           "To physically support the plant and maintain a balance of moisture and aeration around the roots",
           "To chemically alter the pH of the water permanently",
           "To replace the need for any liquid nutrient solution"
          ],
          "answer_index": 1,
          "explanation": "Inert substrates do not provide nutrition; instead, they anchor the plant and hold adequate moisture and air around the root zone.",
          "resource_id": "n05-r34"
         },
         {
          "question_id": "n05-q38",
          "question": "Which growing medium is a popular organic byproduct of the coconut processing industry widely used in home hydroponics?",
          "options": [
           "Expanded clay pellets",
           "Rockwool",
           "Coconut coir",
           "Perlite"
          ],
          "answer_index": 2,
          "explanation": "Coconut coir is an organic medium made from processed coconut husks that retains moisture exceptionally well while providing good aeration.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q39",
          "question": "What makes expanded clay pebbles (hydroton) a favored choice for flood-and-drain or top-feed hydroponic systems?",
          "options": [
           "They dissolve completely in water over time to feed the plants",
           "They are heavy, trap zero oxygen, and stay soggy",
           "They are lightweight, pH-stable, reusable, and provide exceptional drainage and root aeration",
           "They attract beneficial soil earthworms"
          ],
          "answer_index": 2,
          "explanation": "Clay pebbles are rigid, inert, and porous balls that do not pack down tightly, ensuring fantastic airflow and drainage for roots.",
          "resource_id": "n05-r36"
         },
         {
          "question_id": "n05-q40",
          "question": "What is a key characteristic of perlite when used as a hydroponic substrate?",
          "options": [
           "It is a very heavy volcanic rock used to anchor large trees",
           "It is a lightweight, expanded volcanic glass that improves aeration and drainage",
           "It is a sticky organic resin that binds roots together",
           "It is completely water-repellent and toxic to plants"
          ],
          "answer_index": 1,
          "explanation": "Perlite is popped volcanic glass that is extremely lightweight, inert, and frequently mixed with other substrates to increase aeration.",
          "resource_id": "n05-r34"
         },
         {
          "question_id": "n05-q41",
          "question": "When a home grower chooses a growing medium for a passive system like Kratky or a simple wick setup, what property should they prioritize?",
          "options": [
           "High capillary action or balanced water-holding capacity so moisture reaches upper roots",
           "High electrical conductivity that generates its own electricity",
           "Complete impermeability to water and air",
           "Dark pigmentation that absorbs maximum heat"
          ],
          "answer_index": 0,
          "explanation": "Passive systems rely on the substrate's ability to wick or hold moisture effectively so that plant roots stay adequately hydrated.",
          "resource_id": "n05-r35"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "How to control pH and EC levels",
          "url": "https://www.youtube.com/watch?v=2fVVxxxgNDE",
          "description": "A clear video walkthrough on using pH and EC meters and adjusters to keep solutions properly tuned.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n06-r43",
          "type": "article",
          "source_id": "instructables.com",
          "name": "How to Mix Hydroponic Liquid Nutrient Solution",
          "url": "https://www.instructables.com/How-to-Mix-Hydroponic-Liquid-Nutrient-Solution",
          "description": "An article detailing practical step-by-step instructions for carefully adjusting pH levels in liquid fertilizer solutions.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n06-r44",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DIY Hydroponics - With Raspberry Pi",
          "url": "https://www.instructables.com/DIY-Hydroponics-With-Raspberry-Pi",
          "description": "An overview of Electrical Conductivity (EC) as a measure of nutrient concentration and how to tune it.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n06-r45",
          "type": "video",
          "source_id": "youtube.com",
          "name": "The EASIEST way to manage nutrients in hydroponics!",
          "url": "https://www.youtube.com/watch?v=TUMEA2BuKI8",
          "description": "A beginner-friendly guide explaining nutrient management, monitoring tools, and water temperature.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         }
        ],
        "questions": [
         {
          "question_id": "n06-q46",
          "question": "What does EC (Electrical Conductivity) measure in a hydroponic nutrient solution?",
          "options": [
           "The total concentration of dissolved nutrient salts",
           "The acidity or alkalinity of the water",
           "The dissolved oxygen concentration in the reservoir",
           "The exact temperature of the solution"
          ],
          "answer_index": 0,
          "explanation": "EC measures the potential for an electrical current to pass through water, which directly indicates the concentration of dissolved mineral nutrients.",
          "resource_id": "n06-r44"
         },
         {
          "question_id": "n06-q47",
          "question": "Why is it important to add pH adjusters in small increments (like drops or fractions of a milliliter)?",
          "options": [
           "To prevent the reservoir water from freezing",
           "To avoid overshooting the target pH range and stressing the plants",
           "To increase the Electrical Conductivity instantly",
           "To ensure the water pump does not clog"
          ],
          "answer_index": 1,
          "explanation": "Adding pH up or down too quickly can easily cause dramatic swings, overshooting the ideal range and harming delicate plant roots.",
          "resource_id": "n06-r43"
         },
         {
          "question_id": "n06-q48",
          "question": "Which tool is primarily used to determine if your nutrient concentration is within the proper range?",
          "options": [
           "A digital pH pen",
           "An EC or TDS meter",
           "An infrared thermometer",
           "A hygrometer"
          ],
          "answer_index": 1,
          "explanation": "An EC or TDS meter measures the electrical conductivity, letting growers know if the nutrient solution is too weak or too concentrated.",
          "resource_id": null
         },
         {
          "question_id": "n06-q49",
          "question": "What general trend often happens to the pH of a hydroponic nutrient solution as plants take up nutrients over time?",
          "options": [
           "It consistently remains completely neutral without any change",
           "It tends to drift and often becomes more acidic",
           "It automatically converts into pure water",
           "It turns into an alkaline base immediately"
          ],
          "answer_index": 1,
          "explanation": "Hydroponic nutrient solutions often see pH drift over time, frequently dropping and becoming more acidic as plant roots selectively absorb ions.",
          "resource_id": null
         },
         {
          "question_id": "n06-q50",
          "question": "Besides chemical concentrations, why is monitoring solution temperature critical in a hydroponic setup?",
          "options": [
           "Warm water holds less dissolved oxygen, which can suffocate plant roots",
           "Cold water completely stops the water pump from working",
           "Water temperature has zero impact on plant health",
           "Higher temperatures permanently lock the pH at 7.0"
          ],
          "answer_index": 0,
          "explanation": "Warmer water holds significantly less dissolved oxygen, increasing the risk of root rot and other plant health issues.",
          "resource_id": "n06-r45"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "Ebb and Flow Hydroponics Explained (Flood and Drain)",
          "url": "https://www.youtube.com/watch?v=iQOU-nK1crQ",
          "description": "A comprehensive video explaining how ebb and flow systems operate, including flood cycles and plumbing.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n08-r52",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DWC Hydroponics Growing System",
          "url": "https://www.instructables.com/DWC-Hydroponics-Growing-System",
          "description": "An instructional guide detailing the setup of a Deep Water Culture (DWC) system with an air pump and air stone.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n08-r53",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Drip irrigation",
          "url": "https://en.wikipedia.org/wiki/Drip_irrigation",
          "description": "An overview of drip irrigation mechanics, valves, pipes, and targeted root watering.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n08-r54",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "A summary of sub-irrigation ebb and flow principles using timers and pumps.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         }
        ],
        "questions": [
         {
          "question_id": "n08-q55",
          "question": "In a Deep Water Culture (DWC) system, why is an air pump and air stone essential?",
          "options": [
           "To continuously push nutrient solution through overhead drip emitters",
           "To supply necessary oxygen directly to the plant roots submerged in the reservoir",
           "To automatically adjust the pH level of the water",
           "To cycle the water back and forth between trays"
          ],
          "answer_index": 1,
          "explanation": "Because plant roots are fully submerged in water, an air stone and pump are required to keep the water oxygenated so roots do not suffocate.",
          "resource_id": "n08-r52"
         },
         {
          "question_id": "n08-q56",
          "question": "How does an Ebb and Flow (flood and drain) system typically operate?",
          "options": [
           "Roots are permanently submerged in stagnant water without pumps",
           "Water drips continuously onto the surface 24 hours a day",
           "A timer periodically floods the plant container with nutrient solution before it drains back into the reservoir",
           "Nutrients are turned into an ultrasonic fog without liquid movement"
          ],
          "answer_index": 2,
          "explanation": "An ebb and flow system uses a timer to periodically flood the grow tray, giving roots nutrients and moisture before draining back out for aeration.",
          "resource_id": "n08-r54"
         },
         {
          "question_id": "n08-q57",
          "question": "What is the primary purpose of a drip irrigation hydroponic setup?",
          "options": [
           "To flood entire growing rooms to a depth of two feet",
           "To deliver nutrient solution slowly and directly to the base of each plant via emitters",
           "To submerge plant roots completely without aeration",
           "To vaporize water into thick fog clouds"
          ],
          "answer_index": 1,
          "explanation": "Drip irrigation uses a network of tubing and emitters to slowly apply nutrient solution directly to the root zone, minimizing waste.",
          "resource_id": "n08-r53"
         },
         {
          "question_id": "n08-q58",
          "question": "What component is critical in regulating the flood cycles of an Ebb and Flow system?",
          "options": [
           "An adjustable digital plug timer",
           "A high-pressure steam boiler",
           "An ultrasonic fogger disk",
           "A continuous refrigeration unit"
          ],
          "answer_index": 0,
          "explanation": "Timers control when the submersible pump turns on to flood the grow bed and when it turns off to let the solution drain back out.",
          "resource_id": null
         },
         {
          "question_id": "n08-q59",
          "question": "Which active system is generally considered one of the simplest for beginners due to its minimal moving parts beyond an air pump?",
          "options": [
           "Deep Water Culture (DWC)",
           "Commercial Nutrient Film Technique",
           "Advanced multi-tier vertical drip loops",
           "Complex pressurized aquaponic manifolds"
          ],
          "answer_index": 0,
          "explanation": "DWC is popular for beginners because plants sit in net pots suspended over a reservoir with just an air stone, requiring no complex plumbing timers.",
          "resource_id": null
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "How to Build & Set Up a NFT Hydroponic System",
          "url": "https://www.youtube.com/watch?v=Ad1cVm_4T8c",
          "description": "A comprehensive guide on building and setting up an NFT hydroponic system, focusing on channel setup, flow rates, and irrigation.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:50Z"
         },
         {
          "resource_id": "n10-r61",
          "type": "video",
          "source_id": "youtube.com",
          "name": "Why Your NFT Channel is Killing Your Crops After 15 Meters",
          "url": "https://www.youtube.com/watch?v=ZqjDQnHGRng",
          "description": "An instructional overview explaining channel lengths, slopes, and oxygenation management for optimal crop growth in NFT systems.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:50Z"
         },
         {
          "resource_id": "n10-r62",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "An overview of Nutrient Film Technique characteristics, including channel slopes and thin-film recirculation over bare root mats.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:50Z"
         }
        ],
        "questions": [
         {
          "question_id": "n10-q63",
          "question": "What is the recommended longitudinal channel slope range for conventional NFT systems to prevent waterlogging and ponding?",
          "options": [
           "1:100 to 1:200",
           "1:30 to 1:40 (or roughly 1% to 2%)",
           "1:5 to 1:10",
           "No slope is needed"
          ],
          "answer_index": 1,
          "explanation": "Slopes of 1:30 to 1:40 accommodate minor surface irregularities and prevent nutrient solution from ponding in depressed channel areas.",
          "resource_id": "n10-r62"
         },
         {
          "question_id": "n10-q64",
          "question": "Why is keeping continuous NFT channel runs under 15 meters (50 feet) often recommended in commercial setups?",
          "options": [
           "To prevent the pipes from melting",
           "To ensure nutrient solution does not become depleted of dissolved oxygen and minerals by downstream plants",
           "To allow the pump to run without electricity",
           "To increase the weight of the channels"
          ],
          "answer_index": 1,
          "explanation": "As nutrient solution travels down long channels, upstream plants consume dissolved oxygen and nutrients, leading to hypoxic conditions and stunted growth further down the line.",
          "resource_id": "n10-r61"
         },
         {
          "question_id": "n10-q65",
          "question": "What kind of root contact does the Nutrient Film Technique rely on?",
          "options": [
           "Roots fully submerged in deep stagnant water",
           "Roots embedded completely in heavy garden soil",
           "A bare root mat bathed by a continuous, shallow stream of nutrient solution",
           "Completely dry roots misted once a week"
          ],
          "answer_index": 2,
          "explanation": "NFT involves a shallow stream or film of nutrient-rich water flowing past a bare root mat, allowing simultaneous root hydration and oxygen exchange.",
          "resource_id": "n10-r62"
         },
         {
          "question_id": "n10-q66",
          "question": "How is the recirculating nature of an NFT system typically structured?",
          "options": [
           "Water flows once through the channels and is discarded into the sewer",
           "Nutrient solution is pumped from a reservoir through the channels and drained back down to the reservoir in a closed loop",
           "Water is boiled and evaporated onto the leaves",
           "Nutrient solution remains stationary in a sealed bucket with no movement"
          ],
          "answer_index": 1,
          "explanation": "NFT is a recirculating system where solution is pumped from a main reservoir, flows through the growing channels, and returns to the reservoir.",
          "resource_id": "n10-r60"
         },
         {
          "question_id": "n10-q67",
          "question": "What is a primary consequence of improper flow rate regulation or flat channel design in an NFT system?",
          "options": [
           "Rapid plant maturation and doubled yields",
           "Increased root rot, local pooling, and oxygen starvation",
           "Complete elimination of pests",
           "Excessive cooling of the nutrient solution"
          ],
          "answer_index": 1,
          "explanation": "Without proper flow rates and slope, water pools in depressed areas, leading to waterlogging, root suffocation, and plant stress.",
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
          "source_id": "libretexts.org",
          "name": "1.13: Biosecurity - Medicine LibreTexts",
          "url": "https://med.libretexts.org/Bookshelves/Veterinary_Medicine/Veterinary_Preventive_Medicine/01%3A_Chapters/1.13%3A_Biosecurity",
          "description": "An introduction to biosecurity practices and risk factors for preventing disease spread in agricultural and growing facilities.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:50Z"
         },
         {
          "resource_id": "n15-r69",
          "type": "video",
          "source_id": "youtube.com",
          "name": "Installing The Hydroponic System",
          "url": "https://www.youtube.com/watch?v=V3G7ODgEs2g",
          "description": "An overview showing commercial hydroponic installation processes, plumbing layouts, and farm-scale structures.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:50Z"
         }
        ],
        "questions": [
         {
          "question_id": "n15-q70",
          "question": "When scaling up from a home setup to a small commercial hydroponic facility, why is facility layout optimization critical?",
          "options": [
           "It ensures efficient workflow, easy maintenance, and maximum space utilization for crops",
           "It eliminates the need for any water pumps",
           "It allows plants to grow without any nutrient solution",
           "It completely removes the need for lighting"
          ],
          "answer_index": 0,
          "explanation": "An efficient facility layout streamlines daily operations, harvesting, cleaning, and material transport, which are vital for commercial viability.",
          "resource_id": "n15-r69"
         },
         {
          "question_id": "n15-q71",
          "question": "What is the primary role of plumbing manifolds in a commercial hydroponic system?",
          "options": [
           "To decorate the walls of the greenhouse",
           "To distribute nutrient solution evenly from a main supply line to multiple individual growing channels or rows",
           "To mix concentrated dry fertilizer automatically",
           "To heat the greenhouse air during winter"
          ],
          "answer_index": 1,
          "explanation": "Manifolds split a single main water line into multiple controlled outlets to supply uniform flow across numerous growing lines.",
          "resource_id": "n15-r69"
         },
         {
          "question_id": "n15-q72",
          "question": "How do sensors and basic automation benefit a commercial hydroponic operation?",
          "options": [
           "They allow the grower to ignore the facility for months at a time",
           "They continuously monitor key parameters like pH, EC, and water levels, enabling prompt automated or manual corrections",
           "They replace the need for seeds",
           "They increase the humidity to 100% permanently"
          ],
          "answer_index": 1,
          "explanation": "Sensors provide real-time data on critical solution parameters, helping prevent crop failure due to sudden nutrient or pH imbalances.",
          "resource_id": null
         },
         {
          "question_id": "n15-q73",
          "question": "What is a major biosecurity risk factor when scaling up an agricultural or hydroponic facility?",
          "options": [
           "Having too few plants in the facility",
           "The higher number and concentration of plants/production volume, which can accelerate disease spread if pathogens enter",
           "Using plastic pipes instead of metal ones",
           "Installing LED grow lights"
          ],
          "answer_index": 1,
          "explanation": "Higher density and scale increase the mathematical risk and transmission speed of pathogens throughout the facility if biosecurity fails.",
          "resource_id": "n15-r68"
         },
         {
          "question_id": "n15-q74",
          "question": "Which of the following is an effective biosecurity practice for a commercial growing facility?",
          "options": [
           "Allowing unrestricted visitor access to all growing areas without sanitation",
           "Restricting entry, sanitizing equipment, and quarantining new plant material to prevent pathogen introduction",
           "Using untreated pond water directly in all systems",
           "Leaving harvest waste piled up near the intakes"
          ],
          "answer_index": 1,
          "explanation": "Controlling access, cleaning tools, and managing incoming materials are foundational biosecurity measures to safeguard crops from disease.",
          "resource_id": "n15-r68"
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
    "at": 28.6
   },
   {
    "kind": "row",
    "data": {
     "row": 2,
     "d": 1,
     "kind": "tool",
     "id": "lead",
     "label": "research_topics",
     "from": 12.8,
     "to": 28.6,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"focus\": \"Focus on essential macro- and micronutrients for edible crops, how roots absorb them in water, and practical ways to identify and fix common nutrient deficiencies or toxicities at home. Leave advanced biochemistry of ion channels and complex fertilizer chemistry to Nutrient Solution Management.\",\n   \"node_id\": \"n04\"\n  },\n  {\n   \"focus\": \"Focus on comparing common inorganic and organic media suitable for home and small-scale food production, helping the learner choose the right substrate for different setups. Leave advanced irrigation frequency tuning to the active and drip system topics.\",\n   \"node_id\": \"n05\"\n  },\n  {\n   \"focus\": \"Focus on practical steps for mixing nutrient recipes, dosing, and daily monitoring of pH, EC, and temperature for home and small commercial setups. Leave the initial water source purification and basic water chemistry parameters to the prerequisite water chemistry topic.\",\n   \"node_id\": \"n06\"\n  },\n  {\n   \"focus\": \"Focus on how Deep Water Culture, Ebb and Flow, and Drip systems operate, including basic pumps and plumbing for home and small commercial scales. Leave specific channel design for NFT and large facility layouts for Commercial System Design.\",\n   \"node_id\": \"n08\"\n  },\n  {\n   \"focus\": \"Focus on the practical mechanics of Nutrient Film Technique channels, slopes, flow rates, and recirculation tailored for reliable food production. Leave general pump sizing and basic active system types to Active Hydroponic Systems.\",\n   \"node_id\": \"n10\"\n  },\n  {\n   \"focus\": \"Focus on scaling up from home growing to a small commercial facility, covering efficient layout, manifolds, basic automation, sensors, and biosecurity practices. Leave individual system mechanics and nutrient mixing details to the specific preceding system and solution topics.\",\n   \"node_id\": \"n15\"\n  }\n ]\n}",
     "output": "{\n \"researched\": [\n  \"n04\",\n  \"n05\",\n  \"n06\",\n  \"n08\",\n  \"n10\",\n  \"n15\"\n ],\n \"failed\": []\n}",
     "error": ""
    },
    "at": 28.6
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
     "to": 28.6,
     "detail": "Model calls: 12.8 s",
     "input": "Topics to research:\n- n04: Plant Nutrition. Macro- and micronutrients, how roots take them up, and signs of deficiency or toxicity.\n- n05: Hydroponic Growing Media (after Introduction to Hydroponics). Physical properties of substrates, inorganic and organic media, and how to choose one.\n- n06: Nutrient Solution Management (after Water Chemistry, Plant Nutrition). Writing nutrient recipes, mixing and dosing, keeping pH and EC in range, and solution temperature.\n- n08: Active Hydroponic Systems (after Hydroponic Growing Media). Deep water culture, ebb and flow, drip irrigation, and pump and plumbing basics.\n- n10: Nutrient Film Technique (after Nutrient Solution Management, Active Hydroponic Systems). Channel design and slope, flow rate, root mat management, and recirculation.\n- n15: Commercial System Design (after Nutrient Film Technique). Facility layout, plumbing and manifolds, automation and sensors, and biosecurity.\n\n---\n\nMapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,\neach linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,\nplus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner\napproves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers\nsearch, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back\nto the lead to be redone.\n\nYou are the lead. The learner has approved the map below, and your job is to hand its topics to the researchers.\n\nThe map: Hydroponics, standard scope, 8 topics.\nThe learner: Someone new to hydroponics who wants to grow food at home and maybe sell a little.\nThey want included: home and small commercial growing.\n\nYou get the topics to research, each with its id, name, prerequisites and a one-sentence description the mapper wrote\nfor this learner; on a redo, also why each is redone: the judge's note on what to fix, or that its research failed.\n\nFor each topic, write its focus: one or two sentences telling its researcher what this learner needs from it, at the\nlevel its description sets, and what to leave to neighbouring topics. On a redo, the focus must say how to fix what\nthe note says.\n\nThen call research_topics with every topic and its focus, in the order given.\n",
     "output": "{\n \"researched\": [\n  \"n04\",\n  \"n05\",\n  \"n06\",\n  \"n08\",\n  \"n10\",\n  \"n15\"\n ],\n \"failed\": []\n}",
     "error": ""
    },
    "at": 28.6
   },
   {
    "kind": "row",
    "data": {
     "row": 17,
     "d": 0,
     "kind": "agent",
     "id": "judge",
     "label": "Judge",
     "from": 28.6,
     "to": null,
     "detail": "",
     "input": "",
     "output": "",
     "error": ""
    },
    "at": 28.6
   },
   {
    "kind": "row",
    "data": {
     "row": 17,
     "d": 0,
     "kind": "agent",
     "id": "judge",
     "label": "Judge",
     "from": 28.6,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n04\",\n   \"name\": \"Plant Nutrition\",\n   \"description\": \"Macro- and micronutrients, how roots take them up, and signs of deficiency or toxicity.\",\n   \"focus\": \"Focus on essential macro- and micronutrients for edible crops, how roots absorb them in water, and practical ways to identify and fix common nutrient deficiencies or toxicities at home. Leave advanced biochemistry of ion channels and complex fertilizer chemistry to Nutrient Solution Management.\",\n   \"resources\": [\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"Plant Nutrition 101: All Plant Nutrients and Deficiencies Explained\",\n     \"url\": \"https://www.youtube.com/watch?v=QALxEt6OFpc\",\n     \"description\": \"Comprehensive video explanation detailing all essential plant nutrients, macronutrients, micronutrients, and how to spot deficiency symptoms.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"wikipedia.org\",\n     \"title\": \"Plant nutrition\",\n     \"url\": \"https://en.wikipedia.org/wiki/Plant_nutrition\",\n     \"description\": \"Overview of plant nutrition fundamentals and historical artificial nutrient solutions like Hoagland solution used in soilless culture.\"\n    },\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"Plant Disease and Nutrient Deficiency Identification\",\n     \"url\": \"https://www.youtube.com/watch?v=VtdAY1VO1N8\",\n     \"description\": \"Beginner-friendly introduction to identifying plant health issues, focusing on common nutrient deficiencies and visual cues.\"\n    }\n   ],\n   \"quiz\": [\n    {\n     \"question\": \"Which of the following elements is classified as a primary macronutrient essential for vigorous vegetative leaf growth in hydroponic crops?\",\n     \"options\": [\n      \"Nitrogen\",\n      \"Zinc\",\n      \"Molybdenum\",\n      \"Boron\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"Nitrogen is a primary macronutrient required in large amounts by plants to build amino acids, proteins, and lush green foliage.\"\n    },\n    {\n     \"question\": \"What is a common visual symptom of iron deficiency in edible crops grown hydroponically?\",\n     \"options\": [\n      \"Dark purple spots on mature stems\",\n      \"Interveinal chlorosis (yellowing between green veins) in young leaves\",\n      \"Excessive root rot and foul odor\",\n      \"Complete wilting of the entire plant overnight\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Iron is an immobile nutrient within the plant, so its deficiency first appears as interveinal yellowing on new, emerging leaves.\"\n    },\n    {\n     \"question\": \"How do plant roots primarily take up essential mineral nutrients in a hydroponic setup?\",\n     \"options\": [\n      \"As organic soil microbes breaking down solid matter\",\n      \"As dissolved mineral ions directly from the water-nutrient solution\",\n      \"By absorbing solid fertilizer pellets through root hairs\",\n      \"Through airborne vapor condensation on leaf surfaces\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"In hydroponics, nutrients are dissolved into water where they dissociate into mineral ions that are absorbed directly by the roots.\"\n    },\n    {\n     \"question\": \"What generally happens when a specific macronutrient vastly exceeds the recommended concentration range in a hydroponic reservoir?\",\n     \"options\": [\n      \"The plant grows twice as fast indefinitely\",\n      \"Nutrient toxicity occurs, potentially causing leaf burn or locked-out uptake of other elements\",\n      \"The water instantly turns into pure oxygen\",\n      \"Nothing changes because plants can regulate unlimited amounts\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Exceeding recommended nutrient ranges leads to toxicity or osmotic imbalances that damage roots and harm overall plant health.\"\n    },\n    {\n     \"question\": \"Which nutrient category includes elements like iron, manganese, zinc, and boron that plants need in very small quantities?\",\n     \"options\": [\n      \"Macronutrients\",\n      \"Micronutrients\",\n      \"Ballast minerals\",\n      \"Inert buffers\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Micronutrients are vital trace elements that act as essential enzyme cofactors and metabolic boosters, though needed in tiny amounts.\"\n    }\n   ]\n  },\n  {\n   \"node_id\": \"n05\",\n   \"name\": \"Hydroponic Growing Media\",\n   \"description\": \"Physical properties of substrates, inorganic and organic media, and how to choose one.\",\n   \"focus\": \"Focus on comparing common inorganic and organic media suitable for home and small-scale food production, helping the learner choose the right substrate for different setups. Leave advanced irrigation frequency tuning to the active and drip system topics.\",\n   \"resources\": [\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"Hydroponics: Growing Media 101\",\n     \"url\": \"https://www.youtube.com/watch?v=esWrZp6-K8g\",\n     \"description\": \"An introduction to growing media for hydroponics comparing popular substrates like rockwool, perlite, and coconut coir.\"\n    },\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"I Found the Best Grow Medium for Kratky Hydroponics\",\n     \"url\": \"https://www.youtube.com/watch?v=xW903nHH_zA\",\n     \"description\": \"Practical comparison of common grow mediums for home setups, highlighting the benefits of washed coco coir and perlite blends.\"\n    },\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"How Clay Pebbles enhances plant performance | An overview by Greens Hydroponics\",\n     \"url\": \"https://www.youtube.com/watch?v=gkTd3Vbm3LE\",\n     \"description\": \"Overview of expanded clay pebbles as an organic, pH-stable, reusable inert substrate offering excellent aeration and drainage.\"\n    }\n   ],\n   \"quiz\": [\n    {\n     \"question\": \"What is the primary function of an inert growing medium in a hydroponic system?\",\n     \"options\": [\n      \"To supply organic compost and animal manure to the roots\",\n      \"To physically support the plant and maintain a balance of moisture and aeration around the roots\",\n      \"To chemically alter the pH of the water permanently\",\n      \"To replace the need for any liquid nutrient solution\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Inert substrates do not provide nutrition; instead, they anchor the plant and hold adequate moisture and air around the root zone.\"\n    },\n    {\n     \"question\": \"Which growing medium is a popular organic byproduct of the coconut processing industry widely used in home hydroponics?\",\n     \"options\": [\n      \"Expanded clay pellets\",\n      \"Rockwool\",\n      \"Coconut coir\",\n      \"Perlite\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"Coconut coir is an organic medium made from processed coconut husks that retains moisture exceptionally well while providing good aeration.\"\n    },\n    {\n     \"question\": \"What makes expanded clay pebbles (hydroton) a favored choice for flood-and-drain or top-feed hydroponic systems?\",\n     \"options\": [\n      \"They dissolve completely in water over time to feed the plants\",\n      \"They are heavy, trap zero oxygen, and stay soggy\",\n      \"They are lightweight, pH-stable, reusable, and provide exceptional drainage and root aeration\",\n      \"They attract beneficial soil earthworms\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"Clay pebbles are rigid, inert, and porous balls that do not pack down tightly, ensuring fantastic airflow and drainage for roots.\"\n    },\n    {\n     \"question\": \"What is a key characteristic of perlite when used as a hydroponic substrate?\",\n     \"options\": [\n      \"It is a very heavy volcanic rock used to anchor large trees\",\n      \"It is a lightweight, expanded volcanic glass that improves aeration and drainage\",\n      \"It is a sticky organic resin that binds roots together\",\n      \"It is completely water-repellent and toxic to plants\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Perlite is popped volcanic glass that is extremely lightweight, inert, and frequently mixed with other substrates to increase aeration.\"\n    },\n    {\n     \"question\": \"When a home grower chooses a growing medium for a passive system like Kratky or a simple wick setup, what property should they prioritize?\",\n     \"options\": [\n      \"High capillary action or balanced water-holding capacity so moisture reaches upper roots\",\n      \"High electrical conductivity that generates its own electricity\",\n      \"Complete impermeability to water and air\",\n      \"Dark pigmentation that absorbs maximum heat\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"Passive systems rely on the substrate's ability to wick or hold moisture effectively so that plant roots stay adequately hydrated.\"\n    }\n   ]\n  },\n  {\n   \"node_id\": \"n06\",\n   \"name\": \"Nutrient Solution Management\",\n   \"description\": \"Writing nutrient recipes, mixing and dosing, keeping pH and EC in range, and solution temperature.\",\n   \"focus\": \"Focus on practical steps for mixing nutrient recipes, dosing, and daily monitoring of pH, EC, and temperature for home and small commercial setups. Leave the initial water source purification and basic water chemistry parameters to the prerequisite water chemistry topic.\",\n   \"resources\": [\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"How to control pH and EC levels\",\n     \"url\": \"https://www.youtube.com/watch?v=2fVVxxxgNDE\",\n     \"description\": \"A clear video walkthrough on using pH and EC meters and adjusters to keep solutions properly tuned.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"instructables.com\",\n     \"title\": \"How to Mix Hydroponic Liquid Nutrient Solution\",\n     \"url\": \"https://www.instructables.com/How-to-Mix-Hydroponic-Liquid-Nutrient-Solution\",\n     \"description\": \"An article detailing practical step-by-step instructions for carefully adjusting pH levels in liquid fertilizer solutions.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"instructables.com\",\n     \"title\": \"DIY Hydroponics - With Raspberry Pi\",\n     \"url\": \"https://www.instructables.com/DIY-Hydroponics-With-Raspberry-Pi\",\n     \"description\": \"An overview of Electrical Conductivity (EC) as a measure of nutrient concentration and how to tune it.\"\n    },\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"The EASIEST way to manage nutrients in hydroponics!\",\n     \"url\": \"https://www.youtube.com/watch?v=TUMEA2BuKI8\",\n     \"description\": \"A beginner-friendly guide explaining nutrient management, monitoring tools, and water temperature.\"\n    }\n   ],\n   \"quiz\": [\n    {\n     \"question\": \"What does EC (Electrical Conductivity) measure in a hydroponic nutrient solution?\",\n     \"options\": [\n      \"The total concentration of dissolved nutrient salts\",\n      \"The acidity or alkalinity of the water\",\n      \"The dissolved oxygen concentration in the reservoir\",\n      \"The exact temperature of the solution\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"EC measures the potential for an electrical current to pass through water, which directly indicates the concentration of dissolved mineral nutrients.\"\n    },\n    {\n     \"question\": \"Why is it important to add pH adjusters in small increments (like drops or fractions of a milliliter)?\",\n     \"options\": [\n      \"To prevent the reservoir water from freezing\",\n      \"To avoid overshooting the target pH range and stressing the plants\",\n      \"To increase the Electrical Conductivity instantly\",\n      \"To ensure the water pump does not clog\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Adding pH up or down too quickly can easily cause dramatic swings, overshooting the ideal range and harming delicate plant roots.\"\n    },\n    {\n     \"question\": \"Which tool is primarily used to determine if your nutrient concentration is within the proper range?\",\n     \"options\": [\n      \"A digital pH pen\",\n      \"An EC or TDS meter\",\n      \"An infrared thermometer\",\n      \"A hygrometer\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"An EC or TDS meter measures the electrical conductivity, letting growers know if the nutrient solution is too weak or too concentrated.\"\n    },\n    {\n     \"question\": \"What general trend often happens to the pH of a hydroponic nutrient solution as plants take up nutrients over time?\",\n     \"options\": [\n      \"It consistently remains completely neutral without any change\",\n      \"It tends to drift and often becomes more acidic\",\n      \"It automatically converts into pure water\",\n      \"It turns into an alkaline base immediately\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Hydroponic nutrient solutions often see pH drift over time, frequently dropping and becoming more acidic as plant roots selectively absorb ions.\"\n    },\n    {\n     \"question\": \"Besides chemical concentrations, why is monitoring solution temperature critical in a hydroponic setup?\",\n     \"options\": [\n      \"Warm water holds less dissolved oxygen, which can suffocate plant roots\",\n      \"Cold water completely stops the water pump from working\",\n      \"Water temperature has zero impact on plant health\",\n      \"Higher temperatures permanently lock the pH at 7.0\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"Warmer water holds significantly less dissolved oxygen, increasing the risk of root rot and other plant health issues.\"\n    }\n   ]\n  },\n  {\n   \"node_id\": \"n08\",\n   \"name\": \"Active Hydroponic Systems\",\n   \"description\": \"Deep water culture, ebb and flow, drip irrigation, and pump and plumbing basics.\",\n   \"focus\": \"Focus on how Deep Water Culture, Ebb and Flow, and Drip systems operate, including basic pumps and plumbing for home and small commercial scales. Leave specific channel design for NFT and large facility layouts for Commercial System Design.\",\n   \"resources\": [\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"Ebb and Flow Hydroponics Explained (Flood and Drain)\",\n     \"url\": \"https://www.youtube.com/watch?v=iQOU-nK1crQ\",\n     \"description\": \"A comprehensive video explaining how ebb and flow systems operate, including flood cycles and plumbing.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"instructables.com\",\n     \"title\": \"DWC Hydroponics Growing System\",\n     \"url\": \"https://www.instructables.com/DWC-Hydroponics-Growing-System\",\n     \"description\": \"An instructional guide detailing the setup of a Deep Water Culture (DWC) system with an air pump and air stone.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"wikipedia.org\",\n     \"title\": \"Drip irrigation\",\n     \"url\": \"https://en.wikipedia.org/wiki/Drip_irrigation\",\n     \"description\": \"An overview of drip irrigation mechanics, valves, pipes, and targeted root watering.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"wikipedia.org\",\n     \"title\": \"Hydroponics\",\n     \"url\": \"https://en.wikipedia.org/wiki/Hydroponics\",\n     \"description\": \"A summary of sub-irrigation ebb and flow principles using timers and pumps.\"\n    }\n   ],\n   \"quiz\": [\n    {\n     \"question\": \"In a Deep Water Culture (DWC) system, why is an air pump and air stone essential?\",\n     \"options\": [\n      \"To continuously push nutrient solution through overhead drip emitters\",\n      \"To supply necessary oxygen directly to the plant roots submerged in the reservoir\",\n      \"To automatically adjust the pH level of the water\",\n      \"To cycle the water back and forth between trays\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Because plant roots are fully submerged in water, an air stone and pump are required to keep the water oxygenated so roots do not suffocate.\"\n    },\n    {\n     \"question\": \"How does an Ebb and Flow (flood and drain) system typically operate?\",\n     \"options\": [\n      \"Roots are permanently submerged in stagnant water without pumps\",\n      \"Water drips continuously onto the surface 24 hours a day\",\n      \"A timer periodically floods the plant container with nutrient solution before it drains back into the reservoir\",\n      \"Nutrients are turned into an ultrasonic fog without liquid movement\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"An ebb and flow system uses a timer to periodically flood the grow tray, giving roots nutrients and moisture before draining back out for aeration.\"\n    },\n    {\n     \"question\": \"What is the primary purpose of a drip irrigation hydroponic setup?\",\n     \"options\": [\n      \"To flood entire growing rooms to a depth of two feet\",\n      \"To deliver nutrient solution slowly and directly to the base of each plant via emitters\",\n      \"To submerge plant roots completely without aeration\",\n      \"To vaporize water into thick fog clouds\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Drip irrigation uses a network of tubing and emitters to slowly apply nutrient solution directly to the root zone, minimizing waste.\"\n    },\n    {\n     \"question\": \"What component is critical in regulating the flood cycles of an Ebb and Flow system?\",\n     \"options\": [\n      \"An adjustable digital plug timer\",\n      \"A high-pressure steam boiler\",\n      \"An ultrasonic fogger disk\",\n      \"A continuous refrigeration unit\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"Timers control when the submersible pump turns on to flood the grow bed and when it turns off to let the solution drain back out.\"\n    },\n    {\n     \"question\": \"Which active system is generally considered one of the simplest for beginners due to its minimal moving parts beyond an air pump?\",\n     \"options\": [\n      \"Deep Water Culture (DWC)\",\n      \"Commercial Nutrient Film Technique\",\n      \"Advanced multi-tier vertical drip loops\",\n      \"Complex pressurized aquaponic manifolds\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"DWC is popular for beginners because plants sit in net pots suspended over a reservoir with just an air stone, requiring no complex plumbing timers.\"\n    }\n   ]\n  },\n  {\n   \"node_id\": \"n10\",\n   \"name\": \"Nutrient Film Technique\",\n   \"description\": \"Channel design and slope, flow rate, root mat management, and recirculation.\",\n   \"focus\": \"Focus on the practical mechanics of Nutrient Film Technique channels, slopes, flow rates, and recirculation tailored for reliable food production. Leave general pump sizing and basic active system types to Active Hydroponic Systems.\",\n   \"resources\": [\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"How to Build & Set Up a NFT Hydroponic System\",\n     \"url\": \"https://www.youtube.com/watch?v=Ad1cVm_4T8c\",\n     \"description\": \"A comprehensive guide on building and setting up an NFT hydroponic system, focusing on channel setup, flow rates, and irrigation.\"\n    },\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"Why Your NFT Channel is Killing Your Crops After 15 Meters\",\n     \"url\": \"https://www.youtube.com/watch?v=ZqjDQnHGRng\",\n     \"description\": \"An instructional overview explaining channel lengths, slopes, and oxygenation management for optimal crop growth in NFT systems.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"wikipedia.org\",\n     \"title\": \"Hydroponics\",\n     \"url\": \"https://en.wikipedia.org/wiki/Hydroponics\",\n     \"description\": \"An overview of Nutrient Film Technique characteristics, including channel slopes and thin-film recirculation over bare root mats.\"\n    }\n   ],\n   \"quiz\": [\n    {\n     \"question\": \"What is the recommended longitudinal channel slope range for conventional NFT systems to prevent waterlogging and ponding?\",\n     \"options\": [\n      \"1:100 to 1:200\",\n      \"1:30 to 1:40 (or roughly 1% to 2%)\",\n      \"1:5 to 1:10\",\n      \"No slope is needed\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Slopes of 1:30 to 1:40 accommodate minor surface irregularities and prevent nutrient solution from ponding in depressed channel areas.\"\n    },\n    {\n     \"question\": \"Why is keeping continuous NFT channel runs under 15 meters (50 feet) often recommended in commercial setups?\",\n     \"options\": [\n      \"To prevent the pipes from melting\",\n      \"To ensure nutrient solution does not become depleted of dissolved \u2026",
     "output": "",
     "error": ""
    },
    "at": 28.6
   },
   {
    "kind": "row",
    "data": {
     "row": 17,
     "d": 0,
     "kind": "agent",
     "id": "judge",
     "label": "Judge",
     "from": 28.6,
     "to": 39.0,
     "detail": "Model calls: 10.4 s",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n04\",\n   \"name\": \"Plant Nutrition\",\n   \"description\": \"Macro- and micronutrients, how roots take them up, and signs of deficiency or toxicity.\",\n   \"focus\": \"Focus on essential macro- and micronutrients for edible crops, how roots absorb them in water, and practical ways to identify and fix common nutrient deficiencies or toxicities at home. Leave advanced biochemistry of ion channels and complex fertilizer chemistry to Nutrient Solution Management.\",\n   \"resources\": [\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"Plant Nutrition 101: All Plant Nutrients and Deficiencies Explained\",\n     \"url\": \"https://www.youtube.com/watch?v=QALxEt6OFpc\",\n     \"description\": \"Comprehensive video explanation detailing all essential plant nutrients, macronutrients, micronutrients, and how to spot deficiency symptoms.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"wikipedia.org\",\n     \"title\": \"Plant nutrition\",\n     \"url\": \"https://en.wikipedia.org/wiki/Plant_nutrition\",\n     \"description\": \"Overview of plant nutrition fundamentals and historical artificial nutrient solutions like Hoagland solution used in soilless culture.\"\n    },\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"Plant Disease and Nutrient Deficiency Identification\",\n     \"url\": \"https://www.youtube.com/watch?v=VtdAY1VO1N8\",\n     \"description\": \"Beginner-friendly introduction to identifying plant health issues, focusing on common nutrient deficiencies and visual cues.\"\n    }\n   ],\n   \"quiz\": [\n    {\n     \"question\": \"Which of the following elements is classified as a primary macronutrient essential for vigorous vegetative leaf growth in hydroponic crops?\",\n     \"options\": [\n      \"Nitrogen\",\n      \"Zinc\",\n      \"Molybdenum\",\n      \"Boron\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"Nitrogen is a primary macronutrient required in large amounts by plants to build amino acids, proteins, and lush green foliage.\"\n    },\n    {\n     \"question\": \"What is a common visual symptom of iron deficiency in edible crops grown hydroponically?\",\n     \"options\": [\n      \"Dark purple spots on mature stems\",\n      \"Interveinal chlorosis (yellowing between green veins) in young leaves\",\n      \"Excessive root rot and foul odor\",\n      \"Complete wilting of the entire plant overnight\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Iron is an immobile nutrient within the plant, so its deficiency first appears as interveinal yellowing on new, emerging leaves.\"\n    },\n    {\n     \"question\": \"How do plant roots primarily take up essential mineral nutrients in a hydroponic setup?\",\n     \"options\": [\n      \"As organic soil microbes breaking down solid matter\",\n      \"As dissolved mineral ions directly from the water-nutrient solution\",\n      \"By absorbing solid fertilizer pellets through root hairs\",\n      \"Through airborne vapor condensation on leaf surfaces\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"In hydroponics, nutrients are dissolved into water where they dissociate into mineral ions that are absorbed directly by the roots.\"\n    },\n    {\n     \"question\": \"What generally happens when a specific macronutrient vastly exceeds the recommended concentration range in a hydroponic reservoir?\",\n     \"options\": [\n      \"The plant grows twice as fast indefinitely\",\n      \"Nutrient toxicity occurs, potentially causing leaf burn or locked-out uptake of other elements\",\n      \"The water instantly turns into pure oxygen\",\n      \"Nothing changes because plants can regulate unlimited amounts\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Exceeding recommended nutrient ranges leads to toxicity or osmotic imbalances that damage roots and harm overall plant health.\"\n    },\n    {\n     \"question\": \"Which nutrient category includes elements like iron, manganese, zinc, and boron that plants need in very small quantities?\",\n     \"options\": [\n      \"Macronutrients\",\n      \"Micronutrients\",\n      \"Ballast minerals\",\n      \"Inert buffers\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Micronutrients are vital trace elements that act as essential enzyme cofactors and metabolic boosters, though needed in tiny amounts.\"\n    }\n   ]\n  },\n  {\n   \"node_id\": \"n05\",\n   \"name\": \"Hydroponic Growing Media\",\n   \"description\": \"Physical properties of substrates, inorganic and organic media, and how to choose one.\",\n   \"focus\": \"Focus on comparing common inorganic and organic media suitable for home and small-scale food production, helping the learner choose the right substrate for different setups. Leave advanced irrigation frequency tuning to the active and drip system topics.\",\n   \"resources\": [\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"Hydroponics: Growing Media 101\",\n     \"url\": \"https://www.youtube.com/watch?v=esWrZp6-K8g\",\n     \"description\": \"An introduction to growing media for hydroponics comparing popular substrates like rockwool, perlite, and coconut coir.\"\n    },\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"I Found the Best Grow Medium for Kratky Hydroponics\",\n     \"url\": \"https://www.youtube.com/watch?v=xW903nHH_zA\",\n     \"description\": \"Practical comparison of common grow mediums for home setups, highlighting the benefits of washed coco coir and perlite blends.\"\n    },\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"How Clay Pebbles enhances plant performance | An overview by Greens Hydroponics\",\n     \"url\": \"https://www.youtube.com/watch?v=gkTd3Vbm3LE\",\n     \"description\": \"Overview of expanded clay pebbles as an organic, pH-stable, reusable inert substrate offering excellent aeration and drainage.\"\n    }\n   ],\n   \"quiz\": [\n    {\n     \"question\": \"What is the primary function of an inert growing medium in a hydroponic system?\",\n     \"options\": [\n      \"To supply organic compost and animal manure to the roots\",\n      \"To physically support the plant and maintain a balance of moisture and aeration around the roots\",\n      \"To chemically alter the pH of the water permanently\",\n      \"To replace the need for any liquid nutrient solution\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Inert substrates do not provide nutrition; instead, they anchor the plant and hold adequate moisture and air around the root zone.\"\n    },\n    {\n     \"question\": \"Which growing medium is a popular organic byproduct of the coconut processing industry widely used in home hydroponics?\",\n     \"options\": [\n      \"Expanded clay pellets\",\n      \"Rockwool\",\n      \"Coconut coir\",\n      \"Perlite\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"Coconut coir is an organic medium made from processed coconut husks that retains moisture exceptionally well while providing good aeration.\"\n    },\n    {\n     \"question\": \"What makes expanded clay pebbles (hydroton) a favored choice for flood-and-drain or top-feed hydroponic systems?\",\n     \"options\": [\n      \"They dissolve completely in water over time to feed the plants\",\n      \"They are heavy, trap zero oxygen, and stay soggy\",\n      \"They are lightweight, pH-stable, reusable, and provide exceptional drainage and root aeration\",\n      \"They attract beneficial soil earthworms\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"Clay pebbles are rigid, inert, and porous balls that do not pack down tightly, ensuring fantastic airflow and drainage for roots.\"\n    },\n    {\n     \"question\": \"What is a key characteristic of perlite when used as a hydroponic substrate?\",\n     \"options\": [\n      \"It is a very heavy volcanic rock used to anchor large trees\",\n      \"It is a lightweight, expanded volcanic glass that improves aeration and drainage\",\n      \"It is a sticky organic resin that binds roots together\",\n      \"It is completely water-repellent and toxic to plants\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Perlite is popped volcanic glass that is extremely lightweight, inert, and frequently mixed with other substrates to increase aeration.\"\n    },\n    {\n     \"question\": \"When a home grower chooses a growing medium for a passive system like Kratky or a simple wick setup, what property should they prioritize?\",\n     \"options\": [\n      \"High capillary action or balanced water-holding capacity so moisture reaches upper roots\",\n      \"High electrical conductivity that generates its own electricity\",\n      \"Complete impermeability to water and air\",\n      \"Dark pigmentation that absorbs maximum heat\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"Passive systems rely on the substrate's ability to wick or hold moisture effectively so that plant roots stay adequately hydrated.\"\n    }\n   ]\n  },\n  {\n   \"node_id\": \"n06\",\n   \"name\": \"Nutrient Solution Management\",\n   \"description\": \"Writing nutrient recipes, mixing and dosing, keeping pH and EC in range, and solution temperature.\",\n   \"focus\": \"Focus on practical steps for mixing nutrient recipes, dosing, and daily monitoring of pH, EC, and temperature for home and small commercial setups. Leave the initial water source purification and basic water chemistry parameters to the prerequisite water chemistry topic.\",\n   \"resources\": [\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"How to control pH and EC levels\",\n     \"url\": \"https://www.youtube.com/watch?v=2fVVxxxgNDE\",\n     \"description\": \"A clear video walkthrough on using pH and EC meters and adjusters to keep solutions properly tuned.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"instructables.com\",\n     \"title\": \"How to Mix Hydroponic Liquid Nutrient Solution\",\n     \"url\": \"https://www.instructables.com/How-to-Mix-Hydroponic-Liquid-Nutrient-Solution\",\n     \"description\": \"An article detailing practical step-by-step instructions for carefully adjusting pH levels in liquid fertilizer solutions.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"instructables.com\",\n     \"title\": \"DIY Hydroponics - With Raspberry Pi\",\n     \"url\": \"https://www.instructables.com/DIY-Hydroponics-With-Raspberry-Pi\",\n     \"description\": \"An overview of Electrical Conductivity (EC) as a measure of nutrient concentration and how to tune it.\"\n    },\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"The EASIEST way to manage nutrients in hydroponics!\",\n     \"url\": \"https://www.youtube.com/watch?v=TUMEA2BuKI8\",\n     \"description\": \"A beginner-friendly guide explaining nutrient management, monitoring tools, and water temperature.\"\n    }\n   ],\n   \"quiz\": [\n    {\n     \"question\": \"What does EC (Electrical Conductivity) measure in a hydroponic nutrient solution?\",\n     \"options\": [\n      \"The total concentration of dissolved nutrient salts\",\n      \"The acidity or alkalinity of the water\",\n      \"The dissolved oxygen concentration in the reservoir\",\n      \"The exact temperature of the solution\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"EC measures the potential for an electrical current to pass through water, which directly indicates the concentration of dissolved mineral nutrients.\"\n    },\n    {\n     \"question\": \"Why is it important to add pH adjusters in small increments (like drops or fractions of a milliliter)?\",\n     \"options\": [\n      \"To prevent the reservoir water from freezing\",\n      \"To avoid overshooting the target pH range and stressing the plants\",\n      \"To increase the Electrical Conductivity instantly\",\n      \"To ensure the water pump does not clog\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Adding pH up or down too quickly can easily cause dramatic swings, overshooting the ideal range and harming delicate plant roots.\"\n    },\n    {\n     \"question\": \"Which tool is primarily used to determine if your nutrient concentration is within the proper range?\",\n     \"options\": [\n      \"A digital pH pen\",\n      \"An EC or TDS meter\",\n      \"An infrared thermometer\",\n      \"A hygrometer\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"An EC or TDS meter measures the electrical conductivity, letting growers know if the nutrient solution is too weak or too concentrated.\"\n    },\n    {\n     \"question\": \"What general trend often happens to the pH of a hydroponic nutrient solution as plants take up nutrients over time?\",\n     \"options\": [\n      \"It consistently remains completely neutral without any change\",\n      \"It tends to drift and often becomes more acidic\",\n      \"It automatically converts into pure water\",\n      \"It turns into an alkaline base immediately\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Hydroponic nutrient solutions often see pH drift over time, frequently dropping and becoming more acidic as plant roots selectively absorb ions.\"\n    },\n    {\n     \"question\": \"Besides chemical concentrations, why is monitoring solution temperature critical in a hydroponic setup?\",\n     \"options\": [\n      \"Warm water holds less dissolved oxygen, which can suffocate plant roots\",\n      \"Cold water completely stops the water pump from working\",\n      \"Water temperature has zero impact on plant health\",\n      \"Higher temperatures permanently lock the pH at 7.0\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"Warmer water holds significantly less dissolved oxygen, increasing the risk of root rot and other plant health issues.\"\n    }\n   ]\n  },\n  {\n   \"node_id\": \"n08\",\n   \"name\": \"Active Hydroponic Systems\",\n   \"description\": \"Deep water culture, ebb and flow, drip irrigation, and pump and plumbing basics.\",\n   \"focus\": \"Focus on how Deep Water Culture, Ebb and Flow, and Drip systems operate, including basic pumps and plumbing for home and small commercial scales. Leave specific channel design for NFT and large facility layouts for Commercial System Design.\",\n   \"resources\": [\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"Ebb and Flow Hydroponics Explained (Flood and Drain)\",\n     \"url\": \"https://www.youtube.com/watch?v=iQOU-nK1crQ\",\n     \"description\": \"A comprehensive video explaining how ebb and flow systems operate, including flood cycles and plumbing.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"instructables.com\",\n     \"title\": \"DWC Hydroponics Growing System\",\n     \"url\": \"https://www.instructables.com/DWC-Hydroponics-Growing-System\",\n     \"description\": \"An instructional guide detailing the setup of a Deep Water Culture (DWC) system with an air pump and air stone.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"wikipedia.org\",\n     \"title\": \"Drip irrigation\",\n     \"url\": \"https://en.wikipedia.org/wiki/Drip_irrigation\",\n     \"description\": \"An overview of drip irrigation mechanics, valves, pipes, and targeted root watering.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"wikipedia.org\",\n     \"title\": \"Hydroponics\",\n     \"url\": \"https://en.wikipedia.org/wiki/Hydroponics\",\n     \"description\": \"A summary of sub-irrigation ebb and flow principles using timers and pumps.\"\n    }\n   ],\n   \"quiz\": [\n    {\n     \"question\": \"In a Deep Water Culture (DWC) system, why is an air pump and air stone essential?\",\n     \"options\": [\n      \"To continuously push nutrient solution through overhead drip emitters\",\n      \"To supply necessary oxygen directly to the plant roots submerged in the reservoir\",\n      \"To automatically adjust the pH level of the water\",\n      \"To cycle the water back and forth between trays\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Because plant roots are fully submerged in water, an air stone and pump are required to keep the water oxygenated so roots do not suffocate.\"\n    },\n    {\n     \"question\": \"How does an Ebb and Flow (flood and drain) system typically operate?\",\n     \"options\": [\n      \"Roots are permanently submerged in stagnant water without pumps\",\n      \"Water drips continuously onto the surface 24 hours a day\",\n      \"A timer periodically floods the plant container with nutrient solution before it drains back into the reservoir\",\n      \"Nutrients are turned into an ultrasonic fog without liquid movement\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"An ebb and flow system uses a timer to periodically flood the grow tray, giving roots nutrients and moisture before draining back out for aeration.\"\n    },\n    {\n     \"question\": \"What is the primary purpose of a drip irrigation hydroponic setup?\",\n     \"options\": [\n      \"To flood entire growing rooms to a depth of two feet\",\n      \"To deliver nutrient solution slowly and directly to the base of each plant via emitters\",\n      \"To submerge plant roots completely without aeration\",\n      \"To vaporize water into thick fog clouds\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Drip irrigation uses a network of tubing and emitters to slowly apply nutrient solution directly to the root zone, minimizing waste.\"\n    },\n    {\n     \"question\": \"What component is critical in regulating the flood cycles of an Ebb and Flow system?\",\n     \"options\": [\n      \"An adjustable digital plug timer\",\n      \"A high-pressure steam boiler\",\n      \"An ultrasonic fogger disk\",\n      \"A continuous refrigeration unit\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"Timers control when the submersible pump turns on to flood the grow bed and when it turns off to let the solution drain back out.\"\n    },\n    {\n     \"question\": \"Which active system is generally considered one of the simplest for beginners due to its minimal moving parts beyond an air pump?\",\n     \"options\": [\n      \"Deep Water Culture (DWC)\",\n      \"Commercial Nutrient Film Technique\",\n      \"Advanced multi-tier vertical drip loops\",\n      \"Complex pressurized aquaponic manifolds\"\n     ],\n     \"answer_index\": 0,\n     \"explanation\": \"DWC is popular for beginners because plants sit in net pots suspended over a reservoir with just an air stone, requiring no complex plumbing timers.\"\n    }\n   ]\n  },\n  {\n   \"node_id\": \"n10\",\n   \"name\": \"Nutrient Film Technique\",\n   \"description\": \"Channel design and slope, flow rate, root mat management, and recirculation.\",\n   \"focus\": \"Focus on the practical mechanics of Nutrient Film Technique channels, slopes, flow rates, and recirculation tailored for reliable food production. Leave general pump sizing and basic active system types to Active Hydroponic Systems.\",\n   \"resources\": [\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"How to Build & Set Up a NFT Hydroponic System\",\n     \"url\": \"https://www.youtube.com/watch?v=Ad1cVm_4T8c\",\n     \"description\": \"A comprehensive guide on building and setting up an NFT hydroponic system, focusing on channel setup, flow rates, and irrigation.\"\n    },\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"Why Your NFT Channel is Killing Your Crops After 15 Meters\",\n     \"url\": \"https://www.youtube.com/watch?v=ZqjDQnHGRng\",\n     \"description\": \"An instructional overview explaining channel lengths, slopes, and oxygenation management for optimal crop growth in NFT systems.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"wikipedia.org\",\n     \"title\": \"Hydroponics\",\n     \"url\": \"https://en.wikipedia.org/wiki/Hydroponics\",\n     \"description\": \"An overview of Nutrient Film Technique characteristics, including channel slopes and thin-film recirculation over bare root mats.\"\n    }\n   ],\n   \"quiz\": [\n    {\n     \"question\": \"What is the recommended longitudinal channel slope range for conventional NFT systems to prevent waterlogging and ponding?\",\n     \"options\": [\n      \"1:100 to 1:200\",\n      \"1:30 to 1:40 (or roughly 1% to 2%)\",\n      \"1:5 to 1:10\",\n      \"No slope is needed\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Slopes of 1:30 to 1:40 accommodate minor surface irregularities and prevent nutrient solution from ponding in depressed channel areas.\"\n    },\n    {\n     \"question\": \"Why is keeping continuous NFT channel runs under 15 meters (50 feet) often recommended in commercial setups?\",\n     \"options\": [\n      \"To prevent the pipes from melting\",\n      \"To ensure nutrient solution does not become depleted of dissolved \u2026",
     "output": "{\n \"flagged\": [\n  {\n   \"node_id\": \"n15\",\n   \"note\": \"Rule 2 failed: The first resource is from Veterinary Medicine and is off-topic for plant hydroponic facility biosecurity. Find a resource covering greenhouse or hydroponic facility biosecurity.\"\n  }\n ]\n}",
     "error": ""
    },
    "at": 39.0
   },
   {
    "kind": "flagged",
    "data": {
     "topics": {
      "n15": "Rule 2 failed: The first resource is from Veterinary Medicine and is off-topic for plant hydroponic facility biosecurity. Find a resource covering greenhouse or hydroponic facility biosecurity."
     }
    },
    "at": 39.0
   },
   {
    "kind": "row",
    "data": {
     "row": 18,
     "d": 0,
     "kind": "agent",
     "id": "lead",
     "label": "Lead",
     "from": 39.0,
     "to": null,
     "detail": "",
     "input": "",
     "output": "",
     "error": ""
    },
    "at": 39.0
   },
   {
    "kind": "row",
    "data": {
     "row": 18,
     "d": 0,
     "kind": "agent",
     "id": "lead",
     "label": "Lead",
     "from": 39.0,
     "to": null,
     "detail": "",
     "input": "Topics to research:\n- n15: Commercial System Design (after Nutrient Film Technique). Facility layout, plumbing and manifolds, automation and sensors, and biosecurity. Redo because: Rule 2 failed: The first resource is from Veterinary Medicine and is off-topic for plant hydroponic facility biosecurity. Find a resource covering greenhouse or hydroponic facility biosecurity.\n\n---\n\nMapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,\neach linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,\nplus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner\napproves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers\nsearch, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back\nto the lead to be redone.\n\nYou are the lead. The learner has approved the map below, and your job is to hand its topics to the researchers.\n\nThe map: Hydroponics, standard scope, 8 topics.\nThe learner: Someone new to hydroponics who wants to grow food at home and maybe sell a little.\nThey want included: home and small commercial growing.\n\nYou get the topics to research, each with its id, name, prerequisites and a one-sentence description the mapper wrote\nfor this learner; on a redo, also why each is redone: the judge's note on what to fix, or that its research failed.\n\nFor each topic, write its focus: one or two sentences telling its researcher what this learner needs from it, at the\nlevel its description sets, and what to leave to neighbouring topics. On a redo, the focus must say how to fix what\nthe note says.\n\nThen call research_topics with every topic and its focus, in the order given.\n",
     "output": "",
     "error": ""
    },
    "at": 39.0
   },
   {
    "kind": "row",
    "data": {
     "row": 19,
     "d": 1,
     "kind": "tool",
     "id": "lead",
     "label": "research_topics",
     "from": 40.0,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n15\",\n   \"focus\": \"Provide practical guidance on commercial greenhouse and hydroponic facility biosecurity, focusing on pest and disease prevention protocols, sanitation, and contamination control, tailored for a small commercial grower. Do not duplicate general system plumbing or automation covered in other topics.\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 40.0
   },
   {
    "kind": "row",
    "data": {
     "row": 20,
     "d": 2,
     "kind": "agent",
     "id": "r1",
     "label": "Researcher 1",
     "from": 40.0,
     "to": null,
     "detail": "",
     "input": "",
     "output": "",
     "error": ""
    },
    "at": 40.0
   },
   {
    "kind": "row",
    "data": {
     "row": 20,
     "d": 2,
     "kind": "agent",
     "id": "r1",
     "label": "Researcher 1",
     "from": 40.0,
     "to": null,
     "detail": "",
     "input": "Your topics:\n- n15: Commercial System Design. Facility layout, plumbing and manifolds, automation and sensors, and biosecurity. Focus: Provide practical guidance on commercial greenhouse and hydroponic facility biosecurity, focusing on pest and disease prevention protocols, sanitation, and contamination control, tailored for a small commercial grower. Do not duplicate general system plumbing or automation covered in other topics.\n\n---\n\nMapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,\neach linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,\nplus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner\napproves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers\nsearch, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back\nto the lead to be redone.\n\nYou are a researcher. You have some topics of the map below; for each one, find the best learning resources with\nyour search tools and write a short quiz.\n\nThe map: Hydroponics, standard scope, 8 topics.\nThe learner: Someone new to hydroponics who wants to grow food at home and maybe sell a little.\nThey want included: home and small commercial growing.\n\nYou get your topics, each with its id, name, a description the mapper wrote for this learner, and a focus the lead\nwrote for you.\n\n1. In your first turn, call every search tool you need at once, each with all your topics and a short search query\n   per topic: search_articles, search_videos and search_courses for every topic, and search_papers only for topics\n   where research papers suit this learner. Papers are written for experts: keep one only if this learner could\n   follow it, which a beginner almost never can.\n2. Keep up to 6 results per topic, as many good ones as you found, the most useful first and mixing kinds\n   (videos, readings, a course or paper where they fit). Keep a result only if it is in English, on the topic and its\n   focus, at this learner's level, and from a trustworthy source that is safe for them; keep at least one video when\n   a good one was found. Keep a result only by the id a tool gave it (r1, r2, ...). If nothing fits, keep nothing.\n3. Write 5 multiple-choice questions per topic, each with 4 options and exactly one right, a\n   one-sentence explanation that supports the answer, and the id of the kept result it draws on, if any. Test what\n   this learner should understand about the topic, not details of one resource, and don't repeat a question.\n\nThe judge then checks your resources and quizzes, and the topics it flags may be redone. A tool that says a budget\nis used up or a source failed has nothing more to give: carry on with what you have.\n",
     "output": "",
     "error": ""
    },
    "at": 40.0
   },
   {
    "kind": "row",
    "data": {
     "row": 21,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_articles",
     "from": 41.2,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n15\",\n   \"query\": \"commercial hydroponics facility biosecurity sanitation pest prevention\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 41.2
   },
   {
    "kind": "row",
    "data": {
     "row": 22,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_videos",
     "from": 41.2,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"query\": \"commercial hydroponic greenhouse biosecurity sanitation pest management\",\n   \"node_id\": \"n15\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 41.2
   },
   {
    "kind": "row",
    "data": {
     "row": 23,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_courses",
     "from": 41.2,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n15\",\n   \"query\": \"hydroponic greenhouse commercial management\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 41.2
   },
   {
    "kind": "row",
    "data": {
     "row": 24,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_papers",
     "from": 41.2,
     "to": null,
     "detail": "",
     "input": "{\n \"hugging_face\": false,\n \"topics\": [\n  {\n   \"node_id\": \"n15\",\n   \"query\": \"hydroponics biosecurity greenhouse disease management sanitation\"\n  }\n ]\n}",
     "output": "",
     "error": ""
    },
    "at": 41.2
   },
   {
    "kind": "row",
    "data": {
     "row": 23,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_courses",
     "from": 41.2,
     "to": 41.4,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n15\",\n   \"query\": \"hydroponic greenhouse commercial management\"\n  }\n ]\n}",
     "output": "[\n {\n  \"node_id\": \"n15\",\n  \"results\": []\n }\n]",
     "error": ""
    },
    "at": 41.4
   },
   {
    "kind": "row",
    "data": {
     "row": 22,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_videos",
     "from": 41.2,
     "to": 41.8,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"query\": \"commercial hydroponic greenhouse biosecurity sanitation pest management\",\n   \"node_id\": \"n15\"\n  }\n ]\n}",
     "output": "[\n {\n  \"node_id\": \"n15\",\n  \"results\": [\n   {\n    \"id\": \"r143\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"Green House and High Tunnel Sanitation\",\n    \"text\": \"https://r2.dotmailer-surveys.com/816d4f4a53def50e42n586b3aa1bbed6e825-ca62c81a186c05575i38b487dc1762c90e9 Green House and High Tunnel Sanitation \u2013 Ram\u00f3n Arancibia #2xag2030\"\n   },\n   {\n    \"id\": \"r144\",\n    \"type\": \"video\",\n    \"source\": \"youtube.com\",\n    \"title\": \"\ud83e\udd37 \u200bCan Vertical Farming ACTUALLY Feed 10 Billion People?? \ud83e\udd2f\",\n    \"text\": \"\u200bAs global populations surge and arable farmland shrinks, traditional agriculture is facing its biggest crisis in history. Can Vertical Farming & Hydroponic Towers actually replace traditional farming and feed 10 billion people? \u200bIn this comprehensive video, we unpack everything you need to know about Controlled Environment Agriculture (CEA)\u2014from the core mechanics of hydroponic towers and exact chemical ratios to lighting physics, crop suitability, and real-world commercial success stories. \u200bTopics Covered in This Video: Introduction & Core Mechanics of Hydroponics \u200bWhat Crops Can You ACTUALL\"\n   }\n  ]\n }\n]",
     "error": ""
    },
    "at": 41.8
   },
   {
    "kind": "row",
    "data": {
     "row": 21,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_articles",
     "from": 41.2,
     "to": 42.3,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n15\",\n   \"query\": \"commercial hydroponics facility biosecurity sanitation pest prevention\"\n  }\n ]\n}",
     "output": "[\n {\n  \"node_id\": \"n15\",\n  \"results\": [\n   {\n    \"id\": \"r145\",\n    \"type\": \"article\",\n    \"source\": \"libretexts.org\",\n    \"title\": \"1.13: Biosecurity - Medicine LibreTexts\",\n    \"text\": \"As production costs increase, more producers are contracting professional manure handlers and haulers. However, there is a risk of disease being introduced by hiring custom labor. Improper sanitation procedures between farms can potentially spread a number of diseases. Ensure manure management equipment is properly maintained and cleaned, especially if being used at several farm sites. Wash all exterior surfaces of manure handling equipment; check that they are visibly free of organic matter [...] - Provide a footbath and a container of an appropriate disinfectant solution with a scrub brush a\"\n   },\n   {\n    \"id\": \"r146\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Biosecurity\",\n    \"text\": \"Measures taken to counter biosecurity risks typically include compulsory terms of quarantine, and are put in place to minimise the risk of invasive pests or diseases arriving at a specific location that could damage crops and livestock as well as the wider environment. [...] Animal biosecurity takes into account the epidemiological triad for disease occurrence: the individual host, the disease, and the environment in contributing to disease susceptibility. It aims to improve nonspecific immunity of the host to resist the introduction of an agent, or limit the risk that an agent will be sustain\"\n   },\n   {\n    \"id\": \"r147\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Integrated pest management - Wikipedia\",\n    \"text\": \"Sanitation practices are essential. When dealing with plants, one can quarantine or remove diseased plants and take preventive measures such as cleaning of equipment (e.g. pruning shears) and selective disposal of debris to prevent spread of infections and pests.[\\\\[1\\\\]](#cite_note-Zhou-1) Sanitation practices that remove sources of food, water, and shelter are essential to protect homes from pests.[\\\\[14\\\\]](#cite_note-Maley-14) Schools,[\\\\[15\\\\]](#cite_note-15) health care [...] First developed for agricultural pest management,[\\\\[4\\\\]](#cite_note-4) IPM programs are also used to deal with diseases\"\n   },\n   {\n    \"id\": \"r148\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"National Pest Plant Accord\",\n    \"text\": \"The Accord initially came into effect on 1 October 2001 between regional councils and government departments with biosecurity responsibilities, but in 2006 was revised to include the Nursery and Garden Industry Association as a member of the decision-making body. Under the Accord, regional councils undertake surveillance to ensure the pest plants are not being sold, propagated or distributed. [...] # National Pest Plant Accord List of pest plants in New Zealand The National Pest Plant Accord (NPPA) is a New Zealand agreement that identifies pest plants that are prohibited from sale and commerc\"\n   },\n   {\n    \"id\": \"r149\",\n    \"type\": \"article\",\n    \"source\": \"libretexts.org\",\n    \"title\": \"1.13: Biosecurity - Medicine LibreTexts\",\n    \"text\": \"Title: 1.13: Biosecurity - Medicine LibreTexts * Define what is meant by a reportable disease and identify whether a given disease is reportable in the state of Minnesota. * Describe common practices in food animal and companion animal facilities to mitigate risk of disease introduction and movement. Biosecurity is split out by some into bioexclusion (preventing disease from entering a facility) and biocontainment (managing a disease once it is on the premises). Biosecurity in general is a concern for populations of animals and the facilities where they are housed. If the disease of concern is\"\n   },\n   {\n    \"id\": \"r150\",\n    \"type\": \"article\",\n    \"source\": \"ocw.mit.edu\",\n    \"title\": \"[PDF] Prevention and Control of Trachoma through Sanitation and ...\",\n    \"text\": \"\u2013 In 6-7 days, the contents of each cyst divide into thousands of slender sporozoites \u2013 The cysts burst, and the sporozoites migrate through the body \u2013 Sporozoites enter the salivary glands and await transfer to a human host \u2022 Infected mosquito bites another human \u2022 Incubation cycle in the liver \u2013 Sporozoites migrate to the liver and rapidly reproduce asexually Life Cycle of the Malaria Parasite \u2022 Fever-producing cycle in the blood \u2013 Infection spreads to red blood cells where amoeba-like trophozoites develop \u2013 Each trophozoite in an individual blood cell develops into a schizont which divides \"\n   },\n   {\n    \"id\": \"r151\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Biosecurity Act 1993\",\n    \"text\": \"In the Act an \\\"unwanted organism\\\" is defined as one that \\\"is capable or potentially capable of causing unwanted harm to any natural and physical resources or human health\\\" and a \\\"restricted organism\\\" means \\\"any organism for which a containment approval has been granted in accordance with the Hazardous Substances and New Organisms Act 1996\\\". Part 5 of the Act provides for national pest management plans and regional pest management plans. [...] # Biosecurity Act 1993 Act of Parliament in New Zealand - Passed: 1993 - Royal assent: 26 August 1993 - Commenced: 1 October 1993 - Administered by: Mini\"\n   },\n   {\n    \"id\": \"r152\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Swimming pool sanitation - Wikipedia\",\n    \"text\": \"more spherical grains[\\\\[26\\\\]](#cite_note-26), and the fine-sized debris buildup more tightly fills the gaps between sand particles until the filter no longer works as intended[\\\\[27\\\\]](#cite_note-27) due to lessened water-flow rates. Recommended filtration for public/commercial pools is 1 ton sand per 100,000 liters water (10 ounces avdp. per cubic foot of water) \\\\[7.48 US or 6.23 UK gallons]. [...] A well-maintained, properly operating pool filtration and re-circulation system is the first barrier, combating the contaminants large enough to be filtered. Rapid removal of these filterable contam\"\n   },\n   {\n    \"id\": \"r153\",\n    \"type\": \"article\",\n    \"source\": \"wikipedia.org\",\n    \"title\": \"Biosecurity Authority of Fiji\",\n    \"text\": \"# Biosecurity Authority of Fiji - Formed: 17 December 2008 - Website: The Biosecurity Authority of Fiji (BAF) is the commercial statutory authority responsible for managing biosecurity risks in Fiji, predominantly at the border. It was established in 2008 under the Biosecurity Promulgation, following the reorganization of the Quarantine & Inspection Division, and in 2019 was reassigned to the Minister for Agriculture and Waterways. [...] It was formed with the intent to protect the island nation from foreign pests and diseases which threaten the island's agriculture and biodiversity. The autho\"\n   }\n  ]\n }\n]",
     "error": ""
    },
    "at": 42.3
   },
   {
    "kind": "row",
    "data": {
     "row": 24,
     "d": 3,
     "kind": "tool",
     "id": "r1",
     "label": "search_papers",
     "from": 41.2,
     "to": 42.8,
     "detail": "",
     "input": "{\n \"hugging_face\": false,\n \"topics\": [\n  {\n   \"node_id\": \"n15\",\n   \"query\": \"hydroponics biosecurity greenhouse disease management sanitation\"\n  }\n ]\n}",
     "output": "[\n {\n  \"node_id\": \"n15\",\n  \"results\": []\n }\n]",
     "error": ""
    },
    "at": 42.8
   },
   {
    "kind": "row",
    "data": {
     "row": 20,
     "d": 2,
     "kind": "agent",
     "id": "r1",
     "label": "Researcher 1",
     "from": 40.0,
     "to": 46.3,
     "detail": "Model calls: 1.1 s, 3.5 s",
     "input": "Your topics:\n- n15: Commercial System Design. Facility layout, plumbing and manifolds, automation and sensors, and biosecurity. Focus: Provide practical guidance on commercial greenhouse and hydroponic facility biosecurity, focusing on pest and disease prevention protocols, sanitation, and contamination control, tailored for a small commercial grower. Do not duplicate general system plumbing or automation covered in other topics.\n\n---\n\nMapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,\neach linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,\nplus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner\napproves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers\nsearch, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back\nto the lead to be redone.\n\nYou are a researcher. You have some topics of the map below; for each one, find the best learning resources with\nyour search tools and write a short quiz.\n\nThe map: Hydroponics, standard scope, 8 topics.\nThe learner: Someone new to hydroponics who wants to grow food at home and maybe sell a little.\nThey want included: home and small commercial growing.\n\nYou get your topics, each with its id, name, a description the mapper wrote for this learner, and a focus the lead\nwrote for you.\n\n1. In your first turn, call every search tool you need at once, each with all your topics and a short search query\n   per topic: search_articles, search_videos and search_courses for every topic, and search_papers only for topics\n   where research papers suit this learner. Papers are written for experts: keep one only if this learner could\n   follow it, which a beginner almost never can.\n2. Keep up to 6 results per topic, as many good ones as you found, the most useful first and mixing kinds\n   (videos, readings, a course or paper where they fit). Keep a result only if it is in English, on the topic and its\n   focus, at this learner's level, and from a trustworthy source that is safe for them; keep at least one video when\n   a good one was found. Keep a result only by the id a tool gave it (r1, r2, ...). If nothing fits, keep nothing.\n3. Write 5 multiple-choice questions per topic, each with 4 options and exactly one right, a\n   one-sentence explanation that supports the answer, and the id of the kept result it draws on, if any. Test what\n   this learner should understand about the topic, not details of one resource, and don't repeat a question.\n\nThe judge then checks your resources and quizzes, and the topics it flags may be redone. A tool that says a budget\nis used up or a source failed has nothing more to give: carry on with what you have.\n",
     "output": "{\n \"topics\": [\n  {\n   \"node_id\": \"n15\",\n   \"resources\": [\n    {\n     \"result_id\": \"r143\",\n     \"description\": \"Explains critical greenhouse and high tunnel sanitation steps for disease prevention.\"\n    },\n    {\n     \"result_id\": \"r147\",\n     \"description\": \"Outlines essential integrated pest management and sanitation practices for crops.\"\n    },\n    {\n     \"result_id\": \"r149\",\n     \"description\": \"Defines bioexclusion and biocontainment strategies for facility disease mitigation.\"\n    }\n   ],\n   \"questions\": [\n    {\n     \"question\": \"What is the primary goal of bioexclusion in a commercial hydroponic facility?\",\n     \"options\": [\n      \"Maximizing nutrient uptake efficiency\",\n      \"Preventing pests and pathogens from entering the facility\",\n      \"Increasing water flow rates in irrigation manifolds\",\n      \"Automating pH and EC adjustment systems\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Bioexclusion refers specifically to measures and protocols implemented to prevent harmful pests and diseases from entering the production premises.\",\n     \"result_id\": \"r149\"\n    },\n    {\n     \"question\": \"Why is routine sanitation of empty greenhouse structures and equipment essential between crop cycles?\",\n     \"options\": [\n      \"To enhance the intensity of supplemental lighting\",\n      \"To reduce the accumulation of residual chemical fertilizers\",\n      \"To eliminate dormant pathogens, insect eggs, and fungal spores\",\n      \"To calibrate automatic sensor probes\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"Thorough sanitation between crop cycles destroys hidden pests and disease propagules that could otherwise infect the next batch of plants.\",\n     \"result_id\": \"r143\"\n    },\n    {\n     \"question\": \"Which of the following is a key component of an Integrated Pest Management (IPM) program?\",\n     \"options\": [\n      \"Sole reliance on broad-spectrum synthetic pesticides\",\n      \"Quarantining new plant material or removing diseased debris promptly\",\n      \"Eliminating all beneficial organisms from the greenhouse\",\n      \"Increasing ambient relative humidity to 100%\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Quarantining incoming stock and removing infected plant tissue helps stop the spread of infections and pests early.\",\n     \"result_id\": \"r147\"\n    },\n    {\n     \"question\": \"What is the difference between bioexclusion and biocontainment?\",\n     \"options\": [\n      \"Bioexclusion manages pests inside, while biocontainment keeps them out\",\n      \"Bioexclusion prevents entry into the facility, while biocontainment manages an outbreak already present\",\n      \"Bioexclusion applies only to roots, while biocontainment applies to leaves\",\n      \"There is no functional difference between the two terms\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Bioexclusion focuses on keeping outside threats away, whereas biocontainment deals with containing and mitigating a disease once it is already established inside.\",\n     \"result_id\": \"r149\"\n    },\n    {\n     \"question\": \"How do footbaths and restricted entry protocols contribute to facility biosecurity?\",\n     \"options\": [\n      \"They accelerate plant growth rates\",\n      \"They reduce electrical consumption of climate controls\",\n      \"They minimize the mechanical transfer of pathogens into growing areas via personnel\",\n      \"They maintain nutrient solution temperature stability\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"Footbaths and entry controls prevent workers and visitors from tracking weed seeds, fungi, and bacteria into clean production zones on their shoes or clothing.\",\n     \"result_id\": \"r149\"\n    }\n   ]\n  }\n ]\n}",
     "error": ""
    },
    "at": 46.3
   },
   {
    "kind": "plan",
    "data": {
     "plan": {
      "format_version": 1,
      "graph_id": "71bdacd7-a77d-4916-81cf-6e3a7faf908a",
      "name": "Hydroponics",
      "scope": "standard",
      "updated_at": "2026-12-07T08:02:08Z",
      "next_number": 83,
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
        "updated_at": "2026-12-07T08:01:45Z"
       },
       {
        "source_id": "wikipedia.org",
        "name": "Wikipedia",
        "hidden": false,
        "status": "ok",
        "detail": "5 kept",
        "updated_at": "2026-12-07T08:02:08Z"
       },
       {
        "source_id": "instructables.com",
        "name": "Instructables",
        "hidden": false,
        "status": "ok",
        "detail": "3 kept",
        "updated_at": "2026-12-07T08:01:49Z"
       },
       {
        "source_id": "youtube.com",
        "name": "YouTube",
        "hidden": false,
        "status": "ok",
        "detail": "11 kept",
        "updated_at": "2026-12-07T08:01:50Z"
       },
       {
        "source_id": "web",
        "name": "Web search",
        "hidden": false,
        "status": "not_needed",
        "detail": "",
        "updated_at": "2026-12-07T08:01:45Z"
       },
       {
        "source_id": "libretexts.org",
        "name": "LibreTexts",
        "hidden": false,
        "status": "ok",
        "detail": "1 kept",
        "updated_at": "2026-12-07T08:01:50Z"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "Plant Nutrition 101: All Plant Nutrients and Deficiencies Explained",
          "url": "https://www.youtube.com/watch?v=QALxEt6OFpc",
          "description": "Comprehensive video explanation detailing all essential plant nutrients, macronutrients, micronutrients, and how to spot deficiency symptoms.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n04-r27",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Plant nutrition",
          "url": "https://en.wikipedia.org/wiki/Plant_nutrition",
          "description": "Overview of plant nutrition fundamentals and historical artificial nutrient solutions like Hoagland solution used in soilless culture.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n04-r28",
          "type": "video",
          "source_id": "youtube.com",
          "name": "Plant Disease and Nutrient Deficiency Identification",
          "url": "https://www.youtube.com/watch?v=VtdAY1VO1N8",
          "description": "Beginner-friendly introduction to identifying plant health issues, focusing on common nutrient deficiencies and visual cues.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         }
        ],
        "questions": [
         {
          "question_id": "n04-q29",
          "question": "Which of the following elements is classified as a primary macronutrient essential for vigorous vegetative leaf growth in hydroponic crops?",
          "options": [
           "Nitrogen",
           "Zinc",
           "Molybdenum",
           "Boron"
          ],
          "answer_index": 0,
          "explanation": "Nitrogen is a primary macronutrient required in large amounts by plants to build amino acids, proteins, and lush green foliage.",
          "resource_id": "n04-r26"
         },
         {
          "question_id": "n04-q30",
          "question": "What is a common visual symptom of iron deficiency in edible crops grown hydroponically?",
          "options": [
           "Dark purple spots on mature stems",
           "Interveinal chlorosis (yellowing between green veins) in young leaves",
           "Excessive root rot and foul odor",
           "Complete wilting of the entire plant overnight"
          ],
          "answer_index": 1,
          "explanation": "Iron is an immobile nutrient within the plant, so its deficiency first appears as interveinal yellowing on new, emerging leaves.",
          "resource_id": "n04-r28"
         },
         {
          "question_id": "n04-q31",
          "question": "How do plant roots primarily take up essential mineral nutrients in a hydroponic setup?",
          "options": [
           "As organic soil microbes breaking down solid matter",
           "As dissolved mineral ions directly from the water-nutrient solution",
           "By absorbing solid fertilizer pellets through root hairs",
           "Through airborne vapor condensation on leaf surfaces"
          ],
          "answer_index": 1,
          "explanation": "In hydroponics, nutrients are dissolved into water where they dissociate into mineral ions that are absorbed directly by the roots.",
          "resource_id": "n04-r27"
         },
         {
          "question_id": "n04-q32",
          "question": "What generally happens when a specific macronutrient vastly exceeds the recommended concentration range in a hydroponic reservoir?",
          "options": [
           "The plant grows twice as fast indefinitely",
           "Nutrient toxicity occurs, potentially causing leaf burn or locked-out uptake of other elements",
           "The water instantly turns into pure oxygen",
           "Nothing changes because plants can regulate unlimited amounts"
          ],
          "answer_index": 1,
          "explanation": "Exceeding recommended nutrient ranges leads to toxicity or osmotic imbalances that damage roots and harm overall plant health.",
          "resource_id": "n04-r27"
         },
         {
          "question_id": "n04-q33",
          "question": "Which nutrient category includes elements like iron, manganese, zinc, and boron that plants need in very small quantities?",
          "options": [
           "Macronutrients",
           "Micronutrients",
           "Ballast minerals",
           "Inert buffers"
          ],
          "answer_index": 1,
          "explanation": "Micronutrients are vital trace elements that act as essential enzyme cofactors and metabolic boosters, though needed in tiny amounts.",
          "resource_id": "n04-r26"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "Hydroponics: Growing Media 101",
          "url": "https://www.youtube.com/watch?v=esWrZp6-K8g",
          "description": "An introduction to growing media for hydroponics comparing popular substrates like rockwool, perlite, and coconut coir.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n05-r35",
          "type": "video",
          "source_id": "youtube.com",
          "name": "I Found the Best Grow Medium for Kratky Hydroponics",
          "url": "https://www.youtube.com/watch?v=xW903nHH_zA",
          "description": "Practical comparison of common grow mediums for home setups, highlighting the benefits of washed coco coir and perlite blends.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n05-r36",
          "type": "video",
          "source_id": "youtube.com",
          "name": "How Clay Pebbles enhances plant performance | An overview by Greens Hydroponics",
          "url": "https://www.youtube.com/watch?v=gkTd3Vbm3LE",
          "description": "Overview of expanded clay pebbles as an organic, pH-stable, reusable inert substrate offering excellent aeration and drainage.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         }
        ],
        "questions": [
         {
          "question_id": "n05-q37",
          "question": "What is the primary function of an inert growing medium in a hydroponic system?",
          "options": [
           "To supply organic compost and animal manure to the roots",
           "To physically support the plant and maintain a balance of moisture and aeration around the roots",
           "To chemically alter the pH of the water permanently",
           "To replace the need for any liquid nutrient solution"
          ],
          "answer_index": 1,
          "explanation": "Inert substrates do not provide nutrition; instead, they anchor the plant and hold adequate moisture and air around the root zone.",
          "resource_id": "n05-r34"
         },
         {
          "question_id": "n05-q38",
          "question": "Which growing medium is a popular organic byproduct of the coconut processing industry widely used in home hydroponics?",
          "options": [
           "Expanded clay pellets",
           "Rockwool",
           "Coconut coir",
           "Perlite"
          ],
          "answer_index": 2,
          "explanation": "Coconut coir is an organic medium made from processed coconut husks that retains moisture exceptionally well while providing good aeration.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q39",
          "question": "What makes expanded clay pebbles (hydroton) a favored choice for flood-and-drain or top-feed hydroponic systems?",
          "options": [
           "They dissolve completely in water over time to feed the plants",
           "They are heavy, trap zero oxygen, and stay soggy",
           "They are lightweight, pH-stable, reusable, and provide exceptional drainage and root aeration",
           "They attract beneficial soil earthworms"
          ],
          "answer_index": 2,
          "explanation": "Clay pebbles are rigid, inert, and porous balls that do not pack down tightly, ensuring fantastic airflow and drainage for roots.",
          "resource_id": "n05-r36"
         },
         {
          "question_id": "n05-q40",
          "question": "What is a key characteristic of perlite when used as a hydroponic substrate?",
          "options": [
           "It is a very heavy volcanic rock used to anchor large trees",
           "It is a lightweight, expanded volcanic glass that improves aeration and drainage",
           "It is a sticky organic resin that binds roots together",
           "It is completely water-repellent and toxic to plants"
          ],
          "answer_index": 1,
          "explanation": "Perlite is popped volcanic glass that is extremely lightweight, inert, and frequently mixed with other substrates to increase aeration.",
          "resource_id": "n05-r34"
         },
         {
          "question_id": "n05-q41",
          "question": "When a home grower chooses a growing medium for a passive system like Kratky or a simple wick setup, what property should they prioritize?",
          "options": [
           "High capillary action or balanced water-holding capacity so moisture reaches upper roots",
           "High electrical conductivity that generates its own electricity",
           "Complete impermeability to water and air",
           "Dark pigmentation that absorbs maximum heat"
          ],
          "answer_index": 0,
          "explanation": "Passive systems rely on the substrate's ability to wick or hold moisture effectively so that plant roots stay adequately hydrated.",
          "resource_id": "n05-r35"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "How to control pH and EC levels",
          "url": "https://www.youtube.com/watch?v=2fVVxxxgNDE",
          "description": "A clear video walkthrough on using pH and EC meters and adjusters to keep solutions properly tuned.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n06-r43",
          "type": "article",
          "source_id": "instructables.com",
          "name": "How to Mix Hydroponic Liquid Nutrient Solution",
          "url": "https://www.instructables.com/How-to-Mix-Hydroponic-Liquid-Nutrient-Solution",
          "description": "An article detailing practical step-by-step instructions for carefully adjusting pH levels in liquid fertilizer solutions.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n06-r44",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DIY Hydroponics - With Raspberry Pi",
          "url": "https://www.instructables.com/DIY-Hydroponics-With-Raspberry-Pi",
          "description": "An overview of Electrical Conductivity (EC) as a measure of nutrient concentration and how to tune it.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n06-r45",
          "type": "video",
          "source_id": "youtube.com",
          "name": "The EASIEST way to manage nutrients in hydroponics!",
          "url": "https://www.youtube.com/watch?v=TUMEA2BuKI8",
          "description": "A beginner-friendly guide explaining nutrient management, monitoring tools, and water temperature.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         }
        ],
        "questions": [
         {
          "question_id": "n06-q46",
          "question": "What does EC (Electrical Conductivity) measure in a hydroponic nutrient solution?",
          "options": [
           "The total concentration of dissolved nutrient salts",
           "The acidity or alkalinity of the water",
           "The dissolved oxygen concentration in the reservoir",
           "The exact temperature of the solution"
          ],
          "answer_index": 0,
          "explanation": "EC measures the potential for an electrical current to pass through water, which directly indicates the concentration of dissolved mineral nutrients.",
          "resource_id": "n06-r44"
         },
         {
          "question_id": "n06-q47",
          "question": "Why is it important to add pH adjusters in small increments (like drops or fractions of a milliliter)?",
          "options": [
           "To prevent the reservoir water from freezing",
           "To avoid overshooting the target pH range and stressing the plants",
           "To increase the Electrical Conductivity instantly",
           "To ensure the water pump does not clog"
          ],
          "answer_index": 1,
          "explanation": "Adding pH up or down too quickly can easily cause dramatic swings, overshooting the ideal range and harming delicate plant roots.",
          "resource_id": "n06-r43"
         },
         {
          "question_id": "n06-q48",
          "question": "Which tool is primarily used to determine if your nutrient concentration is within the proper range?",
          "options": [
           "A digital pH pen",
           "An EC or TDS meter",
           "An infrared thermometer",
           "A hygrometer"
          ],
          "answer_index": 1,
          "explanation": "An EC or TDS meter measures the electrical conductivity, letting growers know if the nutrient solution is too weak or too concentrated.",
          "resource_id": null
         },
         {
          "question_id": "n06-q49",
          "question": "What general trend often happens to the pH of a hydroponic nutrient solution as plants take up nutrients over time?",
          "options": [
           "It consistently remains completely neutral without any change",
           "It tends to drift and often becomes more acidic",
           "It automatically converts into pure water",
           "It turns into an alkaline base immediately"
          ],
          "answer_index": 1,
          "explanation": "Hydroponic nutrient solutions often see pH drift over time, frequently dropping and becoming more acidic as plant roots selectively absorb ions.",
          "resource_id": null
         },
         {
          "question_id": "n06-q50",
          "question": "Besides chemical concentrations, why is monitoring solution temperature critical in a hydroponic setup?",
          "options": [
           "Warm water holds less dissolved oxygen, which can suffocate plant roots",
           "Cold water completely stops the water pump from working",
           "Water temperature has zero impact on plant health",
           "Higher temperatures permanently lock the pH at 7.0"
          ],
          "answer_index": 0,
          "explanation": "Warmer water holds significantly less dissolved oxygen, increasing the risk of root rot and other plant health issues.",
          "resource_id": "n06-r45"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "Ebb and Flow Hydroponics Explained (Flood and Drain)",
          "url": "https://www.youtube.com/watch?v=iQOU-nK1crQ",
          "description": "A comprehensive video explaining how ebb and flow systems operate, including flood cycles and plumbing.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n08-r52",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DWC Hydroponics Growing System",
          "url": "https://www.instructables.com/DWC-Hydroponics-Growing-System",
          "description": "An instructional guide detailing the setup of a Deep Water Culture (DWC) system with an air pump and air stone.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n08-r53",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Drip irrigation",
          "url": "https://en.wikipedia.org/wiki/Drip_irrigation",
          "description": "An overview of drip irrigation mechanics, valves, pipes, and targeted root watering.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n08-r54",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "A summary of sub-irrigation ebb and flow principles using timers and pumps.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         }
        ],
        "questions": [
         {
          "question_id": "n08-q55",
          "question": "In a Deep Water Culture (DWC) system, why is an air pump and air stone essential?",
          "options": [
           "To continuously push nutrient solution through overhead drip emitters",
           "To supply necessary oxygen directly to the plant roots submerged in the reservoir",
           "To automatically adjust the pH level of the water",
           "To cycle the water back and forth between trays"
          ],
          "answer_index": 1,
          "explanation": "Because plant roots are fully submerged in water, an air stone and pump are required to keep the water oxygenated so roots do not suffocate.",
          "resource_id": "n08-r52"
         },
         {
          "question_id": "n08-q56",
          "question": "How does an Ebb and Flow (flood and drain) system typically operate?",
          "options": [
           "Roots are permanently submerged in stagnant water without pumps",
           "Water drips continuously onto the surface 24 hours a day",
           "A timer periodically floods the plant container with nutrient solution before it drains back into the reservoir",
           "Nutrients are turned into an ultrasonic fog without liquid movement"
          ],
          "answer_index": 2,
          "explanation": "An ebb and flow system uses a timer to periodically flood the grow tray, giving roots nutrients and moisture before draining back out for aeration.",
          "resource_id": "n08-r54"
         },
         {
          "question_id": "n08-q57",
          "question": "What is the primary purpose of a drip irrigation hydroponic setup?",
          "options": [
           "To flood entire growing rooms to a depth of two feet",
           "To deliver nutrient solution slowly and directly to the base of each plant via emitters",
           "To submerge plant roots completely without aeration",
           "To vaporize water into thick fog clouds"
          ],
          "answer_index": 1,
          "explanation": "Drip irrigation uses a network of tubing and emitters to slowly apply nutrient solution directly to the root zone, minimizing waste.",
          "resource_id": "n08-r53"
         },
         {
          "question_id": "n08-q58",
          "question": "What component is critical in regulating the flood cycles of an Ebb and Flow system?",
          "options": [
           "An adjustable digital plug timer",
           "A high-pressure steam boiler",
           "An ultrasonic fogger disk",
           "A continuous refrigeration unit"
          ],
          "answer_index": 0,
          "explanation": "Timers control when the submersible pump turns on to flood the grow bed and when it turns off to let the solution drain back out.",
          "resource_id": null
         },
         {
          "question_id": "n08-q59",
          "question": "Which active system is generally considered one of the simplest for beginners due to its minimal moving parts beyond an air pump?",
          "options": [
           "Deep Water Culture (DWC)",
           "Commercial Nutrient Film Technique",
           "Advanced multi-tier vertical drip loops",
           "Complex pressurized aquaponic manifolds"
          ],
          "answer_index": 0,
          "explanation": "DWC is popular for beginners because plants sit in net pots suspended over a reservoir with just an air stone, requiring no complex plumbing timers.",
          "resource_id": null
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "How to Build & Set Up a NFT Hydroponic System",
          "url": "https://www.youtube.com/watch?v=Ad1cVm_4T8c",
          "description": "A comprehensive guide on building and setting up an NFT hydroponic system, focusing on channel setup, flow rates, and irrigation.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:50Z"
         },
         {
          "resource_id": "n10-r61",
          "type": "video",
          "source_id": "youtube.com",
          "name": "Why Your NFT Channel is Killing Your Crops After 15 Meters",
          "url": "https://www.youtube.com/watch?v=ZqjDQnHGRng",
          "description": "An instructional overview explaining channel lengths, slopes, and oxygenation management for optimal crop growth in NFT systems.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:50Z"
         },
         {
          "resource_id": "n10-r62",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "An overview of Nutrient Film Technique characteristics, including channel slopes and thin-film recirculation over bare root mats.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:50Z"
         }
        ],
        "questions": [
         {
          "question_id": "n10-q63",
          "question": "What is the recommended longitudinal channel slope range for conventional NFT systems to prevent waterlogging and ponding?",
          "options": [
           "1:100 to 1:200",
           "1:30 to 1:40 (or roughly 1% to 2%)",
           "1:5 to 1:10",
           "No slope is needed"
          ],
          "answer_index": 1,
          "explanation": "Slopes of 1:30 to 1:40 accommodate minor surface irregularities and prevent nutrient solution from ponding in depressed channel areas.",
          "resource_id": "n10-r62"
         },
         {
          "question_id": "n10-q64",
          "question": "Why is keeping continuous NFT channel runs under 15 meters (50 feet) often recommended in commercial setups?",
          "options": [
           "To prevent the pipes from melting",
           "To ensure nutrient solution does not become depleted of dissolved oxygen and minerals by downstream plants",
           "To allow the pump to run without electricity",
           "To increase the weight of the channels"
          ],
          "answer_index": 1,
          "explanation": "As nutrient solution travels down long channels, upstream plants consume dissolved oxygen and nutrients, leading to hypoxic conditions and stunted growth further down the line.",
          "resource_id": "n10-r61"
         },
         {
          "question_id": "n10-q65",
          "question": "What kind of root contact does the Nutrient Film Technique rely on?",
          "options": [
           "Roots fully submerged in deep stagnant water",
           "Roots embedded completely in heavy garden soil",
           "A bare root mat bathed by a continuous, shallow stream of nutrient solution",
           "Completely dry roots misted once a week"
          ],
          "answer_index": 2,
          "explanation": "NFT involves a shallow stream or film of nutrient-rich water flowing past a bare root mat, allowing simultaneous root hydration and oxygen exchange.",
          "resource_id": "n10-r62"
         },
         {
          "question_id": "n10-q66",
          "question": "How is the recirculating nature of an NFT system typically structured?",
          "options": [
           "Water flows once through the channels and is discarded into the sewer",
           "Nutrient solution is pumped from a reservoir through the channels and drained back down to the reservoir in a closed loop",
           "Water is boiled and evaporated onto the leaves",
           "Nutrient solution remains stationary in a sealed bucket with no movement"
          ],
          "answer_index": 1,
          "explanation": "NFT is a recirculating system where solution is pumped from a main reservoir, flows through the growing channels, and returns to the reservoir.",
          "resource_id": "n10-r60"
         },
         {
          "question_id": "n10-q67",
          "question": "What is a primary consequence of improper flow rate regulation or flat channel design in an NFT system?",
          "options": [
           "Rapid plant maturation and doubled yields",
           "Increased root rot, local pooling, and oxygen starvation",
           "Complete elimination of pests",
           "Excessive cooling of the nutrient solution"
          ],
          "answer_index": 1,
          "explanation": "Without proper flow rates and slope, water pools in depressed areas, leading to waterlogging, root suffocation, and plant stress.",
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
          "resource_id": "n15-r75",
          "type": "video",
          "source_id": "youtube.com",
          "name": "Green House and High Tunnel Sanitation",
          "url": "https://www.youtube.com/watch?v=F5RUdNuFzVM",
          "description": "Explains critical greenhouse and high tunnel sanitation steps for disease prevention.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:02:08Z"
         },
         {
          "resource_id": "n15-r76",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Integrated pest management - Wikipedia",
          "url": "https://en.wikipedia.org/wiki/Integrated_pest_control",
          "description": "Outlines essential integrated pest management and sanitation practices for crops.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:02:08Z"
         },
         {
          "resource_id": "n15-r77",
          "type": "article",
          "source_id": "libretexts.org",
          "name": "1.13: Biosecurity - Medicine LibreTexts",
          "url": "https://med.libretexts.org/Bookshelves/Veterinary_Medicine/Veterinary_Preventive_Medicine/01:_Chapters/1.13:_Biosecurity",
          "description": "Defines bioexclusion and biocontainment strategies for facility disease mitigation.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:02:08Z"
         }
        ],
        "questions": [
         {
          "question_id": "n15-q78",
          "question": "What is the primary goal of bioexclusion in a commercial hydroponic facility?",
          "options": [
           "Maximizing nutrient uptake efficiency",
           "Preventing pests and pathogens from entering the facility",
           "Increasing water flow rates in irrigation manifolds",
           "Automating pH and EC adjustment systems"
          ],
          "answer_index": 1,
          "explanation": "Bioexclusion refers specifically to measures and protocols implemented to prevent harmful pests and diseases from entering the production premises.",
          "resource_id": "n15-r77"
         },
         {
          "question_id": "n15-q79",
          "question": "Why is routine sanitation of empty greenhouse structures and equipment essential between crop cycles?",
          "options": [
           "To enhance the intensity of supplemental lighting",
           "To reduce the accumulation of residual chemical fertilizers",
           "To eliminate dormant pathogens, insect eggs, and fungal spores",
           "To calibrate automatic sensor probes"
          ],
          "answer_index": 2,
          "explanation": "Thorough sanitation between crop cycles destroys hidden pests and disease propagules that could otherwise infect the next batch of plants.",
          "resource_id": "n15-r75"
         },
         {
          "question_id": "n15-q80",
          "question": "Which of the following is a key component of an Integrated Pest Management (IPM) program?",
          "options": [
           "Sole reliance on broad-spectrum synthetic pesticides",
           "Quarantining new plant material or removing diseased debris promptly",
           "Eliminating all beneficial organisms from the greenhouse",
           "Increasing ambient relative humidity to 100%"
          ],
          "answer_index": 1,
          "explanation": "Quarantining incoming stock and removing infected plant tissue helps stop the spread of infections and pests early.",
          "resource_id": "n15-r76"
         },
         {
          "question_id": "n15-q81",
          "question": "What is the difference between bioexclusion and biocontainment?",
          "options": [
           "Bioexclusion manages pests inside, while biocontainment keeps them out",
           "Bioexclusion prevents entry into the facility, while biocontainment manages an outbreak already present",
           "Bioexclusion applies only to roots, while biocontainment applies to leaves",
           "There is no functional difference between the two terms"
          ],
          "answer_index": 1,
          "explanation": "Bioexclusion focuses on keeping outside threats away, whereas biocontainment deals with containing and mitigating a disease once it is already established inside.",
          "resource_id": "n15-r77"
         },
         {
          "question_id": "n15-q82",
          "question": "How do footbaths and restricted entry protocols contribute to facility biosecurity?",
          "options": [
           "They accelerate plant growth rates",
           "They reduce electrical consumption of climate controls",
           "They minimize the mechanical transfer of pathogens into growing areas via personnel",
           "They maintain nutrient solution temperature stability"
          ],
          "answer_index": 2,
          "explanation": "Footbaths and entry controls prevent workers and visitors from tracking weed seeds, fungi, and bacteria into clean production zones on their shoes or clothing.",
          "resource_id": "n15-r77"
         }
        ],
        "best_score": null,
        "notes": ""
       }
      ]
     },
     "written": [
      "n15"
     ]
    },
    "at": 46.3
   },
   {
    "kind": "row",
    "data": {
     "row": 19,
     "d": 1,
     "kind": "tool",
     "id": "lead",
     "label": "research_topics",
     "from": 40.0,
     "to": 46.3,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n15\",\n   \"focus\": \"Provide practical guidance on commercial greenhouse and hydroponic facility biosecurity, focusing on pest and disease prevention protocols, sanitation, and contamination control, tailored for a small commercial grower. Do not duplicate general system plumbing or automation covered in other topics.\"\n  }\n ]\n}",
     "output": "{\n \"researched\": [\n  \"n15\"\n ],\n \"failed\": []\n}",
     "error": ""
    },
    "at": 46.3
   },
   {
    "kind": "row",
    "data": {
     "row": 18,
     "d": 0,
     "kind": "agent",
     "id": "lead",
     "label": "Lead",
     "from": 39.0,
     "to": 46.3,
     "detail": "Model calls: 1.1 s",
     "input": "Topics to research:\n- n15: Commercial System Design (after Nutrient Film Technique). Facility layout, plumbing and manifolds, automation and sensors, and biosecurity. Redo because: Rule 2 failed: The first resource is from Veterinary Medicine and is off-topic for plant hydroponic facility biosecurity. Find a resource covering greenhouse or hydroponic facility biosecurity.\n\n---\n\nMapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,\neach linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,\nplus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner\napproves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers\nsearch, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back\nto the lead to be redone.\n\nYou are the lead. The learner has approved the map below, and your job is to hand its topics to the researchers.\n\nThe map: Hydroponics, standard scope, 8 topics.\nThe learner: Someone new to hydroponics who wants to grow food at home and maybe sell a little.\nThey want included: home and small commercial growing.\n\nYou get the topics to research, each with its id, name, prerequisites and a one-sentence description the mapper wrote\nfor this learner; on a redo, also why each is redone: the judge's note on what to fix, or that its research failed.\n\nFor each topic, write its focus: one or two sentences telling its researcher what this learner needs from it, at the\nlevel its description sets, and what to leave to neighbouring topics. On a redo, the focus must say how to fix what\nthe note says.\n\nThen call research_topics with every topic and its focus, in the order given.\n",
     "output": "{\n \"researched\": [\n  \"n15\"\n ],\n \"failed\": []\n}",
     "error": ""
    },
    "at": 46.3
   },
   {
    "kind": "row",
    "data": {
     "row": 25,
     "d": 0,
     "kind": "agent",
     "id": "judge",
     "label": "Judge",
     "from": 46.3,
     "to": null,
     "detail": "",
     "input": "",
     "output": "",
     "error": ""
    },
    "at": 46.3
   },
   {
    "kind": "row",
    "data": {
     "row": 25,
     "d": 0,
     "kind": "agent",
     "id": "judge",
     "label": "Judge",
     "from": 46.3,
     "to": null,
     "detail": "",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n15\",\n   \"name\": \"Commercial System Design\",\n   \"description\": \"Facility layout, plumbing and manifolds, automation and sensors, and biosecurity.\",\n   \"focus\": \"Provide practical guidance on commercial greenhouse and hydroponic facility biosecurity, focusing on pest and disease prevention protocols, sanitation, and contamination control, tailored for a small commercial grower. Do not duplicate general system plumbing or automation covered in other topics.\",\n   \"resources\": [\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"Green House and High Tunnel Sanitation\",\n     \"url\": \"https://www.youtube.com/watch?v=F5RUdNuFzVM\",\n     \"description\": \"Explains critical greenhouse and high tunnel sanitation steps for disease prevention.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"wikipedia.org\",\n     \"title\": \"Integrated pest management - Wikipedia\",\n     \"url\": \"https://en.wikipedia.org/wiki/Integrated_pest_control\",\n     \"description\": \"Outlines essential integrated pest management and sanitation practices for crops.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"libretexts.org\",\n     \"title\": \"1.13: Biosecurity - Medicine LibreTexts\",\n     \"url\": \"https://med.libretexts.org/Bookshelves/Veterinary_Medicine/Veterinary_Preventive_Medicine/01:_Chapters/1.13:_Biosecurity\",\n     \"description\": \"Defines bioexclusion and biocontainment strategies for facility disease mitigation.\"\n    }\n   ],\n   \"quiz\": [\n    {\n     \"question\": \"What is the primary goal of bioexclusion in a commercial hydroponic facility?\",\n     \"options\": [\n      \"Maximizing nutrient uptake efficiency\",\n      \"Preventing pests and pathogens from entering the facility\",\n      \"Increasing water flow rates in irrigation manifolds\",\n      \"Automating pH and EC adjustment systems\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Bioexclusion refers specifically to measures and protocols implemented to prevent harmful pests and diseases from entering the production premises.\"\n    },\n    {\n     \"question\": \"Why is routine sanitation of empty greenhouse structures and equipment essential between crop cycles?\",\n     \"options\": [\n      \"To enhance the intensity of supplemental lighting\",\n      \"To reduce the accumulation of residual chemical fertilizers\",\n      \"To eliminate dormant pathogens, insect eggs, and fungal spores\",\n      \"To calibrate automatic sensor probes\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"Thorough sanitation between crop cycles destroys hidden pests and disease propagules that could otherwise infect the next batch of plants.\"\n    },\n    {\n     \"question\": \"Which of the following is a key component of an Integrated Pest Management (IPM) program?\",\n     \"options\": [\n      \"Sole reliance on broad-spectrum synthetic pesticides\",\n      \"Quarantining new plant material or removing diseased debris promptly\",\n      \"Eliminating all beneficial organisms from the greenhouse\",\n      \"Increasing ambient relative humidity to 100%\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Quarantining incoming stock and removing infected plant tissue helps stop the spread of infections and pests early.\"\n    },\n    {\n     \"question\": \"What is the difference between bioexclusion and biocontainment?\",\n     \"options\": [\n      \"Bioexclusion manages pests inside, while biocontainment keeps them out\",\n      \"Bioexclusion prevents entry into the facility, while biocontainment manages an outbreak already present\",\n      \"Bioexclusion applies only to roots, while biocontainment applies to leaves\",\n      \"There is no functional difference between the two terms\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Bioexclusion focuses on keeping outside threats away, whereas biocontainment deals with containing and mitigating a disease once it is already established inside.\"\n    },\n    {\n     \"question\": \"How do footbaths and restricted entry protocols contribute to facility biosecurity?\",\n     \"options\": [\n      \"They accelerate plant growth rates\",\n      \"They reduce electrical consumption of climate controls\",\n      \"They minimize the mechanical transfer of pathogens into growing areas via personnel\",\n      \"They maintain nutrient solution temperature stability\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"Footbaths and entry controls prevent workers and visitors from tracking weed seeds, fungi, and bacteria into clean production zones on their shoes or clothing.\"\n    }\n   ]\n  }\n ],\n \"format_check\": [\n  \"No problems.\"\n ]\n}\n\n---\n\nMapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,\neach linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,\nplus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner\napproves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers\nsearch, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back\nto the lead to be redone.\n\nYou are the judge. You review the researchers' work on the map below before the learner sees it. Topics you flag go\nback to the lead with your note, to be redone if time allows; the rest go to the learner as they are.\n\nThe map: Hydroponics, standard scope, 8 topics.\nThe learner: Someone new to hydroponics who wants to grow food at home and maybe sell a little.\nThey want included: home and small commercial growing.\n\nYou get each topic just researched: its id, name and description (written by the mapper for this learner), its focus\n(written by the lead), the resources its researcher kept (kind, source, title, link and a one-line description) and\nits quiz. You also get the report of Python's format check, which lists problems such as a topic left without\nresults.\n\nFlag a topic if any of these is true:\n1. The format check reports a problem in it.\n2. A resource is not in English, is off the topic, misses what its focus asks for, or is wrong for this learner's\n   level (one that also touches a neighbouring topic is fine).\n3. A resource comes from an untrustworthy source or is unsafe for this learner: spam, a sales page, or content\n   unsuited to them.\n4. A quiz answer is wrong, or its explanation doesn't support it.\n5. A question tests a detail of one resource instead of the topic, or repeats another question.\n\nFlag only what breaks a rule, not wording you would merely phrase differently.\n",
     "output": "",
     "error": ""
    },
    "at": 46.3
   },
   {
    "kind": "row",
    "data": {
     "row": 25,
     "d": 0,
     "kind": "agent",
     "id": "judge",
     "label": "Judge",
     "from": 46.3,
     "to": 50.4,
     "detail": "Model calls: 4.1 s",
     "input": "{\n \"topics\": [\n  {\n   \"node_id\": \"n15\",\n   \"name\": \"Commercial System Design\",\n   \"description\": \"Facility layout, plumbing and manifolds, automation and sensors, and biosecurity.\",\n   \"focus\": \"Provide practical guidance on commercial greenhouse and hydroponic facility biosecurity, focusing on pest and disease prevention protocols, sanitation, and contamination control, tailored for a small commercial grower. Do not duplicate general system plumbing or automation covered in other topics.\",\n   \"resources\": [\n    {\n     \"type\": \"video\",\n     \"source\": \"youtube.com\",\n     \"title\": \"Green House and High Tunnel Sanitation\",\n     \"url\": \"https://www.youtube.com/watch?v=F5RUdNuFzVM\",\n     \"description\": \"Explains critical greenhouse and high tunnel sanitation steps for disease prevention.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"wikipedia.org\",\n     \"title\": \"Integrated pest management - Wikipedia\",\n     \"url\": \"https://en.wikipedia.org/wiki/Integrated_pest_control\",\n     \"description\": \"Outlines essential integrated pest management and sanitation practices for crops.\"\n    },\n    {\n     \"type\": \"article\",\n     \"source\": \"libretexts.org\",\n     \"title\": \"1.13: Biosecurity - Medicine LibreTexts\",\n     \"url\": \"https://med.libretexts.org/Bookshelves/Veterinary_Medicine/Veterinary_Preventive_Medicine/01:_Chapters/1.13:_Biosecurity\",\n     \"description\": \"Defines bioexclusion and biocontainment strategies for facility disease mitigation.\"\n    }\n   ],\n   \"quiz\": [\n    {\n     \"question\": \"What is the primary goal of bioexclusion in a commercial hydroponic facility?\",\n     \"options\": [\n      \"Maximizing nutrient uptake efficiency\",\n      \"Preventing pests and pathogens from entering the facility\",\n      \"Increasing water flow rates in irrigation manifolds\",\n      \"Automating pH and EC adjustment systems\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Bioexclusion refers specifically to measures and protocols implemented to prevent harmful pests and diseases from entering the production premises.\"\n    },\n    {\n     \"question\": \"Why is routine sanitation of empty greenhouse structures and equipment essential between crop cycles?\",\n     \"options\": [\n      \"To enhance the intensity of supplemental lighting\",\n      \"To reduce the accumulation of residual chemical fertilizers\",\n      \"To eliminate dormant pathogens, insect eggs, and fungal spores\",\n      \"To calibrate automatic sensor probes\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"Thorough sanitation between crop cycles destroys hidden pests and disease propagules that could otherwise infect the next batch of plants.\"\n    },\n    {\n     \"question\": \"Which of the following is a key component of an Integrated Pest Management (IPM) program?\",\n     \"options\": [\n      \"Sole reliance on broad-spectrum synthetic pesticides\",\n      \"Quarantining new plant material or removing diseased debris promptly\",\n      \"Eliminating all beneficial organisms from the greenhouse\",\n      \"Increasing ambient relative humidity to 100%\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Quarantining incoming stock and removing infected plant tissue helps stop the spread of infections and pests early.\"\n    },\n    {\n     \"question\": \"What is the difference between bioexclusion and biocontainment?\",\n     \"options\": [\n      \"Bioexclusion manages pests inside, while biocontainment keeps them out\",\n      \"Bioexclusion prevents entry into the facility, while biocontainment manages an outbreak already present\",\n      \"Bioexclusion applies only to roots, while biocontainment applies to leaves\",\n      \"There is no functional difference between the two terms\"\n     ],\n     \"answer_index\": 1,\n     \"explanation\": \"Bioexclusion focuses on keeping outside threats away, whereas biocontainment deals with containing and mitigating a disease once it is already established inside.\"\n    },\n    {\n     \"question\": \"How do footbaths and restricted entry protocols contribute to facility biosecurity?\",\n     \"options\": [\n      \"They accelerate plant growth rates\",\n      \"They reduce electrical consumption of climate controls\",\n      \"They minimize the mechanical transfer of pathogens into growing areas via personnel\",\n      \"They maintain nutrient solution temperature stability\"\n     ],\n     \"answer_index\": 2,\n     \"explanation\": \"Footbaths and entry controls prevent workers and visitors from tracking weed seeds, fungi, and bacteria into clean production zones on their shoes or clothing.\"\n    }\n   ]\n  }\n ],\n \"format_check\": [\n  \"No problems.\"\n ]\n}\n\n---\n\nMapper is an app that turns a subject someone wants to learn into a learning map: topics in an order they can follow,\neach linked to the topics it builds on, with videos, readings and, where they fit, a free course or a research paper,\nplus a short quiz. Four agents build it. The mapper agrees the topics with the learner in a chat. Once the learner\napproves, the lead writes each topic a focus and Python splits the topics among the researchers; the researchers\nsearch, keep the best results and write the quizzes; the judge reviews their work, and the topics it flags go back\nto the lead to be redone.\n\nYou are the judge. You review the researchers' work on the map below before the learner sees it. Topics you flag go\nback to the lead with your note, to be redone if time allows; the rest go to the learner as they are.\n\nThe map: Hydroponics, standard scope, 8 topics.\nThe learner: Someone new to hydroponics who wants to grow food at home and maybe sell a little.\nThey want included: home and small commercial growing.\n\nYou get each topic just researched: its id, name and description (written by the mapper for this learner), its focus\n(written by the lead), the resources its researcher kept (kind, source, title, link and a one-line description) and\nits quiz. You also get the report of Python's format check, which lists problems such as a topic left without\nresults.\n\nFlag a topic if any of these is true:\n1. The format check reports a problem in it.\n2. A resource is not in English, is off the topic, misses what its focus asks for, or is wrong for this learner's\n   level (one that also touches a neighbouring topic is fine).\n3. A resource comes from an untrustworthy source or is unsafe for this learner: spam, a sales page, or content\n   unsuited to them.\n4. A quiz answer is wrong, or its explanation doesn't support it.\n5. A question tests a detail of one resource instead of the topic, or repeats another question.\n\nFlag only what breaks a rule, not wording you would merely phrase differently.\n",
     "output": "{\n \"flagged\": []\n}",
     "error": ""
    },
    "at": 50.4
   },
   {
    "kind": "plan",
    "data": {
     "plan": {
      "format_version": 1,
      "graph_id": "71bdacd7-a77d-4916-81cf-6e3a7faf908a",
      "name": "Hydroponics",
      "scope": "standard",
      "updated_at": "2026-12-07T08:02:08Z",
      "next_number": 83,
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
        "updated_at": "2026-12-07T08:01:45Z"
       },
       {
        "source_id": "wikipedia.org",
        "name": "Wikipedia",
        "hidden": false,
        "status": "ok",
        "detail": "5 kept",
        "updated_at": "2026-12-07T08:02:08Z"
       },
       {
        "source_id": "instructables.com",
        "name": "Instructables",
        "hidden": false,
        "status": "ok",
        "detail": "3 kept",
        "updated_at": "2026-12-07T08:01:49Z"
       },
       {
        "source_id": "youtube.com",
        "name": "YouTube",
        "hidden": false,
        "status": "ok",
        "detail": "11 kept",
        "updated_at": "2026-12-07T08:01:50Z"
       },
       {
        "source_id": "web",
        "name": "Web search",
        "hidden": false,
        "status": "not_needed",
        "detail": "",
        "updated_at": "2026-12-07T08:01:45Z"
       },
       {
        "source_id": "libretexts.org",
        "name": "LibreTexts",
        "hidden": false,
        "status": "ok",
        "detail": "1 kept",
        "updated_at": "2026-12-07T08:01:50Z"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "Plant Nutrition 101: All Plant Nutrients and Deficiencies Explained",
          "url": "https://www.youtube.com/watch?v=QALxEt6OFpc",
          "description": "Comprehensive video explanation detailing all essential plant nutrients, macronutrients, micronutrients, and how to spot deficiency symptoms.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n04-r27",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Plant nutrition",
          "url": "https://en.wikipedia.org/wiki/Plant_nutrition",
          "description": "Overview of plant nutrition fundamentals and historical artificial nutrient solutions like Hoagland solution used in soilless culture.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n04-r28",
          "type": "video",
          "source_id": "youtube.com",
          "name": "Plant Disease and Nutrient Deficiency Identification",
          "url": "https://www.youtube.com/watch?v=VtdAY1VO1N8",
          "description": "Beginner-friendly introduction to identifying plant health issues, focusing on common nutrient deficiencies and visual cues.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         }
        ],
        "questions": [
         {
          "question_id": "n04-q29",
          "question": "Which of the following elements is classified as a primary macronutrient essential for vigorous vegetative leaf growth in hydroponic crops?",
          "options": [
           "Nitrogen",
           "Zinc",
           "Molybdenum",
           "Boron"
          ],
          "answer_index": 0,
          "explanation": "Nitrogen is a primary macronutrient required in large amounts by plants to build amino acids, proteins, and lush green foliage.",
          "resource_id": "n04-r26"
         },
         {
          "question_id": "n04-q30",
          "question": "What is a common visual symptom of iron deficiency in edible crops grown hydroponically?",
          "options": [
           "Dark purple spots on mature stems",
           "Interveinal chlorosis (yellowing between green veins) in young leaves",
           "Excessive root rot and foul odor",
           "Complete wilting of the entire plant overnight"
          ],
          "answer_index": 1,
          "explanation": "Iron is an immobile nutrient within the plant, so its deficiency first appears as interveinal yellowing on new, emerging leaves.",
          "resource_id": "n04-r28"
         },
         {
          "question_id": "n04-q31",
          "question": "How do plant roots primarily take up essential mineral nutrients in a hydroponic setup?",
          "options": [
           "As organic soil microbes breaking down solid matter",
           "As dissolved mineral ions directly from the water-nutrient solution",
           "By absorbing solid fertilizer pellets through root hairs",
           "Through airborne vapor condensation on leaf surfaces"
          ],
          "answer_index": 1,
          "explanation": "In hydroponics, nutrients are dissolved into water where they dissociate into mineral ions that are absorbed directly by the roots.",
          "resource_id": "n04-r27"
         },
         {
          "question_id": "n04-q32",
          "question": "What generally happens when a specific macronutrient vastly exceeds the recommended concentration range in a hydroponic reservoir?",
          "options": [
           "The plant grows twice as fast indefinitely",
           "Nutrient toxicity occurs, potentially causing leaf burn or locked-out uptake of other elements",
           "The water instantly turns into pure oxygen",
           "Nothing changes because plants can regulate unlimited amounts"
          ],
          "answer_index": 1,
          "explanation": "Exceeding recommended nutrient ranges leads to toxicity or osmotic imbalances that damage roots and harm overall plant health.",
          "resource_id": "n04-r27"
         },
         {
          "question_id": "n04-q33",
          "question": "Which nutrient category includes elements like iron, manganese, zinc, and boron that plants need in very small quantities?",
          "options": [
           "Macronutrients",
           "Micronutrients",
           "Ballast minerals",
           "Inert buffers"
          ],
          "answer_index": 1,
          "explanation": "Micronutrients are vital trace elements that act as essential enzyme cofactors and metabolic boosters, though needed in tiny amounts.",
          "resource_id": "n04-r26"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "Hydroponics: Growing Media 101",
          "url": "https://www.youtube.com/watch?v=esWrZp6-K8g",
          "description": "An introduction to growing media for hydroponics comparing popular substrates like rockwool, perlite, and coconut coir.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n05-r35",
          "type": "video",
          "source_id": "youtube.com",
          "name": "I Found the Best Grow Medium for Kratky Hydroponics",
          "url": "https://www.youtube.com/watch?v=xW903nHH_zA",
          "description": "Practical comparison of common grow mediums for home setups, highlighting the benefits of washed coco coir and perlite blends.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         },
         {
          "resource_id": "n05-r36",
          "type": "video",
          "source_id": "youtube.com",
          "name": "How Clay Pebbles enhances plant performance | An overview by Greens Hydroponics",
          "url": "https://www.youtube.com/watch?v=gkTd3Vbm3LE",
          "description": "Overview of expanded clay pebbles as an organic, pH-stable, reusable inert substrate offering excellent aeration and drainage.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:45Z"
         }
        ],
        "questions": [
         {
          "question_id": "n05-q37",
          "question": "What is the primary function of an inert growing medium in a hydroponic system?",
          "options": [
           "To supply organic compost and animal manure to the roots",
           "To physically support the plant and maintain a balance of moisture and aeration around the roots",
           "To chemically alter the pH of the water permanently",
           "To replace the need for any liquid nutrient solution"
          ],
          "answer_index": 1,
          "explanation": "Inert substrates do not provide nutrition; instead, they anchor the plant and hold adequate moisture and air around the root zone.",
          "resource_id": "n05-r34"
         },
         {
          "question_id": "n05-q38",
          "question": "Which growing medium is a popular organic byproduct of the coconut processing industry widely used in home hydroponics?",
          "options": [
           "Expanded clay pellets",
           "Rockwool",
           "Coconut coir",
           "Perlite"
          ],
          "answer_index": 2,
          "explanation": "Coconut coir is an organic medium made from processed coconut husks that retains moisture exceptionally well while providing good aeration.",
          "resource_id": "n05-r35"
         },
         {
          "question_id": "n05-q39",
          "question": "What makes expanded clay pebbles (hydroton) a favored choice for flood-and-drain or top-feed hydroponic systems?",
          "options": [
           "They dissolve completely in water over time to feed the plants",
           "They are heavy, trap zero oxygen, and stay soggy",
           "They are lightweight, pH-stable, reusable, and provide exceptional drainage and root aeration",
           "They attract beneficial soil earthworms"
          ],
          "answer_index": 2,
          "explanation": "Clay pebbles are rigid, inert, and porous balls that do not pack down tightly, ensuring fantastic airflow and drainage for roots.",
          "resource_id": "n05-r36"
         },
         {
          "question_id": "n05-q40",
          "question": "What is a key characteristic of perlite when used as a hydroponic substrate?",
          "options": [
           "It is a very heavy volcanic rock used to anchor large trees",
           "It is a lightweight, expanded volcanic glass that improves aeration and drainage",
           "It is a sticky organic resin that binds roots together",
           "It is completely water-repellent and toxic to plants"
          ],
          "answer_index": 1,
          "explanation": "Perlite is popped volcanic glass that is extremely lightweight, inert, and frequently mixed with other substrates to increase aeration.",
          "resource_id": "n05-r34"
         },
         {
          "question_id": "n05-q41",
          "question": "When a home grower chooses a growing medium for a passive system like Kratky or a simple wick setup, what property should they prioritize?",
          "options": [
           "High capillary action or balanced water-holding capacity so moisture reaches upper roots",
           "High electrical conductivity that generates its own electricity",
           "Complete impermeability to water and air",
           "Dark pigmentation that absorbs maximum heat"
          ],
          "answer_index": 0,
          "explanation": "Passive systems rely on the substrate's ability to wick or hold moisture effectively so that plant roots stay adequately hydrated.",
          "resource_id": "n05-r35"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "How to control pH and EC levels",
          "url": "https://www.youtube.com/watch?v=2fVVxxxgNDE",
          "description": "A clear video walkthrough on using pH and EC meters and adjusters to keep solutions properly tuned.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n06-r43",
          "type": "article",
          "source_id": "instructables.com",
          "name": "How to Mix Hydroponic Liquid Nutrient Solution",
          "url": "https://www.instructables.com/How-to-Mix-Hydroponic-Liquid-Nutrient-Solution",
          "description": "An article detailing practical step-by-step instructions for carefully adjusting pH levels in liquid fertilizer solutions.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n06-r44",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DIY Hydroponics - With Raspberry Pi",
          "url": "https://www.instructables.com/DIY-Hydroponics-With-Raspberry-Pi",
          "description": "An overview of Electrical Conductivity (EC) as a measure of nutrient concentration and how to tune it.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n06-r45",
          "type": "video",
          "source_id": "youtube.com",
          "name": "The EASIEST way to manage nutrients in hydroponics!",
          "url": "https://www.youtube.com/watch?v=TUMEA2BuKI8",
          "description": "A beginner-friendly guide explaining nutrient management, monitoring tools, and water temperature.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         }
        ],
        "questions": [
         {
          "question_id": "n06-q46",
          "question": "What does EC (Electrical Conductivity) measure in a hydroponic nutrient solution?",
          "options": [
           "The total concentration of dissolved nutrient salts",
           "The acidity or alkalinity of the water",
           "The dissolved oxygen concentration in the reservoir",
           "The exact temperature of the solution"
          ],
          "answer_index": 0,
          "explanation": "EC measures the potential for an electrical current to pass through water, which directly indicates the concentration of dissolved mineral nutrients.",
          "resource_id": "n06-r44"
         },
         {
          "question_id": "n06-q47",
          "question": "Why is it important to add pH adjusters in small increments (like drops or fractions of a milliliter)?",
          "options": [
           "To prevent the reservoir water from freezing",
           "To avoid overshooting the target pH range and stressing the plants",
           "To increase the Electrical Conductivity instantly",
           "To ensure the water pump does not clog"
          ],
          "answer_index": 1,
          "explanation": "Adding pH up or down too quickly can easily cause dramatic swings, overshooting the ideal range and harming delicate plant roots.",
          "resource_id": "n06-r43"
         },
         {
          "question_id": "n06-q48",
          "question": "Which tool is primarily used to determine if your nutrient concentration is within the proper range?",
          "options": [
           "A digital pH pen",
           "An EC or TDS meter",
           "An infrared thermometer",
           "A hygrometer"
          ],
          "answer_index": 1,
          "explanation": "An EC or TDS meter measures the electrical conductivity, letting growers know if the nutrient solution is too weak or too concentrated.",
          "resource_id": null
         },
         {
          "question_id": "n06-q49",
          "question": "What general trend often happens to the pH of a hydroponic nutrient solution as plants take up nutrients over time?",
          "options": [
           "It consistently remains completely neutral without any change",
           "It tends to drift and often becomes more acidic",
           "It automatically converts into pure water",
           "It turns into an alkaline base immediately"
          ],
          "answer_index": 1,
          "explanation": "Hydroponic nutrient solutions often see pH drift over time, frequently dropping and becoming more acidic as plant roots selectively absorb ions.",
          "resource_id": null
         },
         {
          "question_id": "n06-q50",
          "question": "Besides chemical concentrations, why is monitoring solution temperature critical in a hydroponic setup?",
          "options": [
           "Warm water holds less dissolved oxygen, which can suffocate plant roots",
           "Cold water completely stops the water pump from working",
           "Water temperature has zero impact on plant health",
           "Higher temperatures permanently lock the pH at 7.0"
          ],
          "answer_index": 0,
          "explanation": "Warmer water holds significantly less dissolved oxygen, increasing the risk of root rot and other plant health issues.",
          "resource_id": "n06-r45"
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "Ebb and Flow Hydroponics Explained (Flood and Drain)",
          "url": "https://www.youtube.com/watch?v=iQOU-nK1crQ",
          "description": "A comprehensive video explaining how ebb and flow systems operate, including flood cycles and plumbing.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n08-r52",
          "type": "article",
          "source_id": "instructables.com",
          "name": "DWC Hydroponics Growing System",
          "url": "https://www.instructables.com/DWC-Hydroponics-Growing-System",
          "description": "An instructional guide detailing the setup of a Deep Water Culture (DWC) system with an air pump and air stone.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n08-r53",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Drip irrigation",
          "url": "https://en.wikipedia.org/wiki/Drip_irrigation",
          "description": "An overview of drip irrigation mechanics, valves, pipes, and targeted root watering.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         },
         {
          "resource_id": "n08-r54",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "A summary of sub-irrigation ebb and flow principles using timers and pumps.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:49Z"
         }
        ],
        "questions": [
         {
          "question_id": "n08-q55",
          "question": "In a Deep Water Culture (DWC) system, why is an air pump and air stone essential?",
          "options": [
           "To continuously push nutrient solution through overhead drip emitters",
           "To supply necessary oxygen directly to the plant roots submerged in the reservoir",
           "To automatically adjust the pH level of the water",
           "To cycle the water back and forth between trays"
          ],
          "answer_index": 1,
          "explanation": "Because plant roots are fully submerged in water, an air stone and pump are required to keep the water oxygenated so roots do not suffocate.",
          "resource_id": "n08-r52"
         },
         {
          "question_id": "n08-q56",
          "question": "How does an Ebb and Flow (flood and drain) system typically operate?",
          "options": [
           "Roots are permanently submerged in stagnant water without pumps",
           "Water drips continuously onto the surface 24 hours a day",
           "A timer periodically floods the plant container with nutrient solution before it drains back into the reservoir",
           "Nutrients are turned into an ultrasonic fog without liquid movement"
          ],
          "answer_index": 2,
          "explanation": "An ebb and flow system uses a timer to periodically flood the grow tray, giving roots nutrients and moisture before draining back out for aeration.",
          "resource_id": "n08-r54"
         },
         {
          "question_id": "n08-q57",
          "question": "What is the primary purpose of a drip irrigation hydroponic setup?",
          "options": [
           "To flood entire growing rooms to a depth of two feet",
           "To deliver nutrient solution slowly and directly to the base of each plant via emitters",
           "To submerge plant roots completely without aeration",
           "To vaporize water into thick fog clouds"
          ],
          "answer_index": 1,
          "explanation": "Drip irrigation uses a network of tubing and emitters to slowly apply nutrient solution directly to the root zone, minimizing waste.",
          "resource_id": "n08-r53"
         },
         {
          "question_id": "n08-q58",
          "question": "What component is critical in regulating the flood cycles of an Ebb and Flow system?",
          "options": [
           "An adjustable digital plug timer",
           "A high-pressure steam boiler",
           "An ultrasonic fogger disk",
           "A continuous refrigeration unit"
          ],
          "answer_index": 0,
          "explanation": "Timers control when the submersible pump turns on to flood the grow bed and when it turns off to let the solution drain back out.",
          "resource_id": null
         },
         {
          "question_id": "n08-q59",
          "question": "Which active system is generally considered one of the simplest for beginners due to its minimal moving parts beyond an air pump?",
          "options": [
           "Deep Water Culture (DWC)",
           "Commercial Nutrient Film Technique",
           "Advanced multi-tier vertical drip loops",
           "Complex pressurized aquaponic manifolds"
          ],
          "answer_index": 0,
          "explanation": "DWC is popular for beginners because plants sit in net pots suspended over a reservoir with just an air stone, requiring no complex plumbing timers.",
          "resource_id": null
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
          "type": "video",
          "source_id": "youtube.com",
          "name": "How to Build & Set Up a NFT Hydroponic System",
          "url": "https://www.youtube.com/watch?v=Ad1cVm_4T8c",
          "description": "A comprehensive guide on building and setting up an NFT hydroponic system, focusing on channel setup, flow rates, and irrigation.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:50Z"
         },
         {
          "resource_id": "n10-r61",
          "type": "video",
          "source_id": "youtube.com",
          "name": "Why Your NFT Channel is Killing Your Crops After 15 Meters",
          "url": "https://www.youtube.com/watch?v=ZqjDQnHGRng",
          "description": "An instructional overview explaining channel lengths, slopes, and oxygenation management for optimal crop growth in NFT systems.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:50Z"
         },
         {
          "resource_id": "n10-r62",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Hydroponics",
          "url": "https://en.wikipedia.org/wiki/Hydroponics",
          "description": "An overview of Nutrient Film Technique characteristics, including channel slopes and thin-film recirculation over bare root mats.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:01:50Z"
         }
        ],
        "questions": [
         {
          "question_id": "n10-q63",
          "question": "What is the recommended longitudinal channel slope range for conventional NFT systems to prevent waterlogging and ponding?",
          "options": [
           "1:100 to 1:200",
           "1:30 to 1:40 (or roughly 1% to 2%)",
           "1:5 to 1:10",
           "No slope is needed"
          ],
          "answer_index": 1,
          "explanation": "Slopes of 1:30 to 1:40 accommodate minor surface irregularities and prevent nutrient solution from ponding in depressed channel areas.",
          "resource_id": "n10-r62"
         },
         {
          "question_id": "n10-q64",
          "question": "Why is keeping continuous NFT channel runs under 15 meters (50 feet) often recommended in commercial setups?",
          "options": [
           "To prevent the pipes from melting",
           "To ensure nutrient solution does not become depleted of dissolved oxygen and minerals by downstream plants",
           "To allow the pump to run without electricity",
           "To increase the weight of the channels"
          ],
          "answer_index": 1,
          "explanation": "As nutrient solution travels down long channels, upstream plants consume dissolved oxygen and nutrients, leading to hypoxic conditions and stunted growth further down the line.",
          "resource_id": "n10-r61"
         },
         {
          "question_id": "n10-q65",
          "question": "What kind of root contact does the Nutrient Film Technique rely on?",
          "options": [
           "Roots fully submerged in deep stagnant water",
           "Roots embedded completely in heavy garden soil",
           "A bare root mat bathed by a continuous, shallow stream of nutrient solution",
           "Completely dry roots misted once a week"
          ],
          "answer_index": 2,
          "explanation": "NFT involves a shallow stream or film of nutrient-rich water flowing past a bare root mat, allowing simultaneous root hydration and oxygen exchange.",
          "resource_id": "n10-r62"
         },
         {
          "question_id": "n10-q66",
          "question": "How is the recirculating nature of an NFT system typically structured?",
          "options": [
           "Water flows once through the channels and is discarded into the sewer",
           "Nutrient solution is pumped from a reservoir through the channels and drained back down to the reservoir in a closed loop",
           "Water is boiled and evaporated onto the leaves",
           "Nutrient solution remains stationary in a sealed bucket with no movement"
          ],
          "answer_index": 1,
          "explanation": "NFT is a recirculating system where solution is pumped from a main reservoir, flows through the growing channels, and returns to the reservoir.",
          "resource_id": "n10-r60"
         },
         {
          "question_id": "n10-q67",
          "question": "What is a primary consequence of improper flow rate regulation or flat channel design in an NFT system?",
          "options": [
           "Rapid plant maturation and doubled yields",
           "Increased root rot, local pooling, and oxygen starvation",
           "Complete elimination of pests",
           "Excessive cooling of the nutrient solution"
          ],
          "answer_index": 1,
          "explanation": "Without proper flow rates and slope, water pools in depressed areas, leading to waterlogging, root suffocation, and plant stress.",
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
          "resource_id": "n15-r75",
          "type": "video",
          "source_id": "youtube.com",
          "name": "Green House and High Tunnel Sanitation",
          "url": "https://www.youtube.com/watch?v=F5RUdNuFzVM",
          "description": "Explains critical greenhouse and high tunnel sanitation steps for disease prevention.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:02:08Z"
         },
         {
          "resource_id": "n15-r76",
          "type": "article",
          "source_id": "wikipedia.org",
          "name": "Integrated pest management - Wikipedia",
          "url": "https://en.wikipedia.org/wiki/Integrated_pest_control",
          "description": "Outlines essential integrated pest management and sanitation practices for crops.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:02:08Z"
         },
         {
          "resource_id": "n15-r77",
          "type": "article",
          "source_id": "libretexts.org",
          "name": "1.13: Biosecurity - Medicine LibreTexts",
          "url": "https://med.libretexts.org/Bookshelves/Veterinary_Medicine/Veterinary_Preventive_Medicine/01:_Chapters/1.13:_Biosecurity",
          "description": "Defines bioexclusion and biocontainment strategies for facility disease mitigation.",
          "hidden": false,
          "done": false,
          "updated_at": "2026-12-07T08:02:08Z"
         }
        ],
        "questions": [
         {
          "question_id": "n15-q78",
          "question": "What is the primary goal of bioexclusion in a commercial hydroponic facility?",
          "options": [
           "Maximizing nutrient uptake efficiency",
           "Preventing pests and pathogens from entering the facility",
           "Increasing water flow rates in irrigation manifolds",
           "Automating pH and EC adjustment systems"
          ],
          "answer_index": 1,
          "explanation": "Bioexclusion refers specifically to measures and protocols implemented to prevent harmful pests and diseases from entering the production premises.",
          "resource_id": "n15-r77"
         },
         {
          "question_id": "n15-q79",
          "question": "Why is routine sanitation of empty greenhouse structures and equipment essential between crop cycles?",
          "options": [
           "To enhance the intensity of supplemental lighting",
           "To reduce the accumulation of residual chemical fertilizers",
           "To eliminate dormant pathogens, insect eggs, and fungal spores",
           "To calibrate automatic sensor probes"
          ],
          "answer_index": 2,
          "explanation": "Thorough sanitation between crop cycles destroys hidden pests and disease propagules that could otherwise infect the next batch of plants.",
          "resource_id": "n15-r75"
         },
         {
          "question_id": "n15-q80",
          "question": "Which of the following is a key component of an Integrated Pest Management (IPM) program?",
          "options": [
           "Sole reliance on broad-spectrum synthetic pesticides",
           "Quarantining new plant material or removing diseased debris promptly",
           "Eliminating all beneficial organisms from the greenhouse",
           "Increasing ambient relative humidity to 100%"
          ],
          "answer_index": 1,
          "explanation": "Quarantining incoming stock and removing infected plant tissue helps stop the spread of infections and pests early.",
          "resource_id": "n15-r76"
         },
         {
          "question_id": "n15-q81",
          "question": "What is the difference between bioexclusion and biocontainment?",
          "options": [
           "Bioexclusion manages pests inside, while biocontainment keeps them out",
           "Bioexclusion prevents entry into the facility, while biocontainment manages an outbreak already present",
           "Bioexclusion applies only to roots, while biocontainment applies to leaves",
           "There is no functional difference between the two terms"
          ],
          "answer_index": 1,
          "explanation": "Bioexclusion focuses on keeping outside threats away, whereas biocontainment deals with containing and mitigating a disease once it is already established inside.",
          "resource_id": "n15-r77"
         },
         {
          "question_id": "n15-q82",
          "question": "How do footbaths and restricted entry protocols contribute to facility biosecurity?",
          "options": [
           "They accelerate plant growth rates",
           "They reduce electrical consumption of climate controls",
           "They minimize the mechanical transfer of pathogens into growing areas via personnel",
           "They maintain nutrient solution temperature stability"
          ],
          "answer_index": 2,
          "explanation": "Footbaths and entry controls prevent workers and visitors from tracking weed seeds, fungi, and bacteria into clean production zones on their shoes or clothing.",
          "resource_id": "n15-r77"
         }
        ],
        "best_score": null,
        "notes": ""
       }
      ]
     },
     "written": []
    },
    "at": 50.4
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
     "flagged": {},
     "unchecked": [],
     "out_of_time": []
    },
    "at": 50.4
   },
   {
    "kind": "end",
    "data": {
     "status": "done"
    },
    "at": 50.4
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
