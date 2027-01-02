import { EP010_SUBTITLE, EP010_TITLE, EP010_TOPIC } from "./ep010-agenda";
import type { Episode } from "./types";

export const EP010: Episode = {
  id: "ep010",
  number: 10,
  slug: "ep010",
  title: `${EP010_TITLE} | ${EP010_TOPIC}`,
  shortTitle: EP010_TITLE,
  scheduledDate: "2027-01-02",
  youtubeVideoId: "S9jv0GSSDUo",
  youtubeUrl: "https://youtube.com/live/S9jv0GSSDUo",
  reminderUrl: "https://youtube.com/live/S9jv0GSSDUo",
  thumbnail: "https://i.ytimg.com/vi/S9jv0GSSDUo/maxresdefault.jpg",
  description: `10th Episode Special. ${EP010_SUBTITLE}.`,
  summary:
    "What changes when agents work across the whole SDLC? Hany Saad and Ahmed Mamdoh follow one user request through six stages, look inside a Software Factory and open the first CodeShift challenge of 2027.",
  overview: [
    `${EP010_SUBTITLE}.`,
    "Hany Saad and Ahmed Mamdoh follow one request, “I want to save a workshop for later,” from a learner's sentence to a repeatable engineering workflow.",
    "Saturday 2 January 2027, 7:00 PM Cairo, 60 minutes.",
  ],
  topics: [
    "AI-Native Engineering",
    "Coding Agents",
    "Architecture & System Design",
    "Engineering Fundamentals",
    "Leadership & AI Adoption",
  ],
  audienceLevels: ["Students", "Juniors", "Seniors", "Tech Leads", "Companies"],
  tags: [
    "agentic SDLC",
    "software factory",
    "coding agents",
    "harness engineering",
    "forward deployed engineer",
    "agentic software engineer",
    "GitHub Copilot",
    "WorxForge",
    "Workshop Finder",
  ],
  takeaways: [
    "One small request touches every stage of the SDLC, and each stage leaves something the next one can use.",
    "Saved is not Booked. Agree on the words before an agent writes the code.",
    "Check the result and the side effects, with examples written independently of the code.",
    "A Software Factory reuses the workspace, tools, commands and feedback. Only the examples change.",
    "New titles are appearing, such as Forward Deployed Engineer, who builds AI applications inside the customer’s systems.",
  ],
  actionItems: [
    "Write down what “save” and “book” mean before you write code.",
    "Write one Given, When, Then example before the first prompt.",
    "Start Day 1 of the study week.",
    "In Week 2, define and build Workshop Finder with a coding agent.",
    "After Week 2, share your GitHub repository and feedback in the episode comments.",
  ],
  resourceIds: [],
  slides: [],
  presentationLabel: "Presentation & Resources",
  presentationCover: {
    subtitle: `${EP010_TITLE}\n${EP010_SUBTITLE}`,
    question: EP010_TOPIC,
    // The opening frame shows EP001 in this place; see ep010-presentation.ts.
    stages: [
      {
        title: "What should developers learn now?",
        role: "EP001. As AI writes more code, engineers still decide what problem to solve.",
      },
    ],
  },
  resourceSlideTitles: ["Updates, Playbook, Factory & Roles", "WorxForge & the R1–R11 Videos"],
  brief: {
    summaryHeadline: EP010_SUBTITLE,
    summary: [
      "EP010 is the 10th Episode Special. It starts with nine episodes in four minutes and connects them into one workflow.",
      "One request, saving a workshop for later, goes through Plan, Design, Build, Test, Deploy and Maintain, and then we ask what a Software Factory changes.",
      "It closes with Your First Challenge in 2027: one week to study, one week to define and build an app with a coding agent.",
    ],
    lessons: [
      {
        title: "Follow one request through six stages",
        body: "What “save a workshop for later” means in Plan, Design, Build, Test, Deploy and Maintain, and what each stage leaves behind.",
        link: { label: "Open the six stages", url: "/episodes/ep010/slides?slide=playbook-loop" },
      },
      {
        title: "See what a Software Factory is",
        body: "What it is, where the idea started and whether you would trust it.",
        link: { label: "Open the factory", url: "/episodes/ep010/slides?slide=factory-idea" },
      },
      {
        title: "Meet the new roles in the AI era",
        body: "Some of the new job titles, and the roadmap for the Forward Deployed Engineer (FDE).",
        link: { label: "Open the new roles", url: "/episodes/ep010/slides?slide=new-roles" },
      },
      {
        title: "Choose one unfamiliar part",
        body: "The original comb picture of the Agentic Software Engineer.",
        link: { label: "Open the comb", url: "/episodes/ep010/slides?slide=comb-shaped" },
      },
      {
        title: "Start your first challenge in 2027",
        body: "Two weeks: study with the WorxForge plan, then define and build Workshop Finder with a coding agent.",
        link: { label: "Open the challenge", url: "/episodes/ep010/slides?slide=worxforge-case" },
      },
    ],
    actions: [
      {
        role: "Students & juniors",
        items: [
          "Start Day 1 and keep one note per day about what you expected and what happened.",
          "Trace one request across React, the API and the database.",
        ],
      },
      {
        role: "Developers & seniors",
        items: [
          "Write the result and the side effects you expect before you prompt.",
          "Keep one failing case as a regression test.",
        ],
      },
      {
        role: "Leads & engineering managers",
        items: [
          "List what your team already reuses between features.",
          "Write a one-page pilot brief with a baseline and a simpler alternative.",
        ],
      },
    ],
    resourceGroups: [
      {
        label: "AI updates, playbook, factory and roles",
        items: [
          {
            title: "Codex app",
            provider: "OpenAI",
            url: "https://openai.com/index/introducing-the-codex-app/",
            access: "Free",
          },
          {
            title: "Google Antigravity 2.0",
            provider: "Google",
            url: "https://developers.googleblog.com/all-the-news-from-the-google-io-2026-developer-keynote/",
            access: "Free",
          },
          {
            title: "GitHub Copilot Fusion",
            provider: "Microsoft event session",
            url: "https://www.microsoft.com/en-us/thesource-developer/Event/624/route-and-orchestrate-models-with-github-copilot-fusion",
            access: "Free",
          },
          {
            title: "OpenAI Skydive",
            provider: "OpenAI",
            url: "https://openai.com/index/meet-skydive/",
            access: "Free",
          },
          {
            title: "Anthropic Rattle",
            provider: "Anthropic · research preview",
            url: "https://github.com/anthropics/rattle",
            access: "Free",
          },
          {
            title: "Claude Opus and Sonnet 5.6",
            provider: "Anthropic",
            url: "https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6",
            access: "Free",
          },
          {
            title: "AI-native SDLC playbook",
            provider: "Anthropic",
            url: "https://claude.com/resources/articles/the-ai-native-sdlc-playbook",
            access: "Free",
          },
          {
            title: "Software Factories",
            provider: "StrongDM",
            url: "https://factory.strongdm.ai/",
            access: "Free",
          },
          {
            title: "Harness engineering",
            provider: "OpenAI",
            url: "https://openai.com/index/harness-engineering/",
            access: "Free",
          },
          {
            title: "Evaluations for agents",
            provider: "Anthropic",
            url: "https://www.anthropic.com/research/demystifying-evals-for-ai-agents",
            access: "Free",
          },
          {
            title: "FDE field guide",
            provider: "Anthropic",
            url: "https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents",
            access: "Free",
          },
          {
            title: "FDE partner learning path",
            provider: "Anthropic partners · may need sign-in",
            url: "https://anthropic-partners.skilljar.com/path/claude-fde",
            access: "Access varies",
          },
          {
            title: "Applied AI Engineer example",
            provider: "Anthropic job listing",
            url: "https://job-boards.greenhouse.io/anthropic/jobs/5057647008",
            access: "Free",
          },
          {
            title: "Anthropic careers",
            provider: "Current role descriptions",
            url: "https://www.anthropic.com/careers/jobs",
            access: "Free",
          },
        ],
      },
      {
        label: "WorxForge programming foundations",
        items: [
          {
            title: "WorxForge repository",
            provider: "ITWorx, MIT license",
            url: "https://github.com/itworx/WorxForge",
            access: "Free",
          },
          {
            title: "WorxForge whitepaper",
            provider: "Learning plan, pages 9 and 10",
            url: "https://github.com/itworx/WorxForge/blob/main/docs/Whitepaper/WorxForge-Juniors-and-AI-Coding-Agents.pdf",
            access: "Free",
          },
          {
            title: "WorxForge architecture",
            provider: "ITWorx",
            url: "https://github.com/itworx/WorxForge/blob/main/docs/architecture.md",
            access: "Free",
          },
          {
            title: "C# fundamentals",
            provider: "Passionate Coders",
            url: "https://www.youtube.com/watch?v=DZHohhJDjHk&list=PLsV97AQt78NT0H8J71qe7edwRpAirfqOI",
            access: "Free",
            ref: "R1",
          },
          {
            title: "EF Core",
            provider: "DevCreed",
            url: "https://www.youtube.com/watch?v=I9eMtI_RnUQ&list=PL62tSREI9C-cHV28v-EqWinveTTAos8Pp",
            access: "Free",
            ref: "R2",
          },
          {
            title: "ASP.NET Core API",
            provider: "Julio Casal",
            url: "https://www.youtube.com/watch?v=YbRe4iIVYJk",
            access: "Free",
            ref: "R3",
          },
          {
            title: "HTML, CSS and JavaScript",
            provider: "devdojo",
            url: "https://www.youtube.com/watch?v=_GTMOmRrqkU",
            access: "Free",
            ref: "R4",
          },
          {
            title: "Modern JavaScript",
            provider: "Programming with Mosh",
            url: "https://www.youtube.com/watch?v=NCwa_xi0Uuc",
            access: "Free",
            ref: "R5",
          },
          {
            title: "JavaScript for React",
            provider: "PedroTech",
            url: "https://www.youtube.com/watch?v=m55PTVUrlnA",
            access: "Free",
            ref: "R6",
          },
          {
            title: "React components and hooks",
            provider: "JavaScript Mastery",
            url: "https://www.youtube.com/watch?v=dCLhUialKPQ",
            access: "Free",
            ref: "R7",
          },
          {
            title: "Clean Architecture",
            provider: "Milan Jovanović",
            url: "https://www.youtube.com/watch?v=fe4iuaoxGbA",
            access: "Free",
            ref: "R8",
          },
          {
            title: "xUnit testing",
            provider: "Nick Chapsas",
            url: "https://www.youtube.com/watch?v=2Wp8en1I9oQ",
            access: "Free",
            ref: "R9",
          },
          {
            title: "Git and GitHub",
            provider: "freeCodeCamp.org",
            url: "https://www.youtube.com/watch?v=RGOj5yH7evk",
            access: "Free",
            ref: "R10",
          },
          {
            title: "Advanced C#",
            provider: "Passionate Coders (optional)",
            url: "https://www.youtube.com/playlist?list=PLsV97AQt78NQYhO7NqlBTrJX_Nsk3SmyY",
            access: "Free",
            ref: "R11",
          },
        ],
      },
    ],
    resourcesNote:
      "Choose relevant lessons. Some of the original course examples use older .NET versions, and R11 is optional.",
    finalMessage:
      "Keep a familiar task and the same acceptance examples. When the tool changes, compare the result, the effort and the cost.",
  },
};
