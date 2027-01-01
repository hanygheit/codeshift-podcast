import type { Episode } from "./types";

export const EP010: Episode = {
  id: "ep010",
  number: 10,
  slug: "ep010",
  title: "The 2027 Software Engineer: New Rules, New Skills, New Opportunities",
  shortTitle: "The 2027 Software Engineer",
  scheduledDate: "2027-01-02",
  youtubeVideoId: "S9jv0GSSDUo",
  youtubeUrl: "https://youtube.com/live/S9jv0GSSDUo",
  reminderUrl: "https://youtube.com/live/S9jv0GSSDUo",
  thumbnail: "https://i.ytimg.com/vi/S9jv0GSSDUo/maxresdefault.jpg",
  description:
    "10th Episode Special — The Evolution of Software Engineering in 2026 & Getting Ready for 2027. The episode examines 2026 evidence, evolving engineering roles and what software engineers should learn to prepare for 2027.",
  summary:
    "The CodeShift hosts connect nine episodes through the Agentic SDLC, separate evidence from interpretation, and turn 2027 career choices into a practical engineering roadmap.",
  overview: [
    "AI Breakthroughs, the Agentic SDLC Roadmap & the Future of Software Engineering.",
    "Hany Saad & Ahmed Mamdoh. No guest. They look back at 2026 and prepare viewers for 2027 through skills, roles and proof of capability.",
    "Saturday 2 January 2027, 7:00 PM Cairo, 60 minutes.",
  ],
  topics: [
    "AI-Native Engineering",
    "Coding Agents",
    "Architecture & System Design",
    "Engineering Fundamentals",
    "Career Growth",
    "Leadership & AI Adoption",
  ],
  audienceLevels: ["Students", "Juniors", "Seniors", "Tech Leads", "Companies"],
  tags: [
    "2027 software engineer",
    "agentic SDLC",
    "AI-native engineering",
    "coding agents",
    "comb-shaped engineer",
    "career roadmap",
    "specification-driven development",
    "software factory",
  ],
  takeaways: [
    "Making code is cheaper; framing, judging, integrating and owning it remains valuable.",
    "2026 moved coding agents from isolated help toward supervised engineering systems.",
    "Specification, context, verification and governance grow with agent autonomy.",
    "The future engineer combines engineering breadth with domain and AI capability.",
    "A career plan is credible only when it produces visible evidence of competency.",
  ],
  actionItems: [
    "Assess your five skill groups without AI assistance.",
    "Study five real listings and identify the responsibilities behind each title.",
    "Choose one direction for six months instead of collecting tools.",
    "Build one project that proves your two largest gaps.",
    "Make one independent claim you can explain, test and defend.",
  ],
  resourceIds: [],
  slides: [],
  presentationLabel: "Presentation & Resources",
  presentationCover: {
    subtitle: "AI Breakthroughs, the Agentic SDLC Roadmap & the Future of Software Engineering",
    question: "10th Episode Special",
    stages: [
      { title: "Assess", role: "Find the real gaps" },
      { title: "Choose", role: "Select a direction" },
      { title: "Build", role: "Test one idea", agent: true },
      { title: "Prove", role: "Show judgment and outcomes" },
    ],
  },
  resourceSlideTitles: ["Official 2026 Engineering Resources", "Research, Careers & Further Study"],
  brief: {
    summaryHeadline: "The code was never the whole job.",
    summary: [
      "EP010 is a 10th Episode Special that connects EP001–EP009 through the evolution of the software engineer.",
      "It separates verified developments, vendor announcements, observed trends and CodeShift recommendations.",
      "The 60-minute live roadmap is also a reference for students, juniors, seniors, tech leads and engineering managers.",
    ],
    lessons: [
      {
        title: "Assess the 2026 evidence",
        link: {
          label: "Explore the 2026 AI Evolution Timeline",
          url: "/episodes/ep010/slides?slide=timeline-2026",
        },
        body: "See what changed, which claims are verified, and which conclusions require interpretation.",
      },
      {
        title: "Map the Agentic SDLC",
        link: {
          label: "Open the Agentic SDLC Roadmap",
          url: "/episodes/ep010/slides?slide=agentic-sdlc",
        },
        body: "Connect plans, specifications, implementation, validation, deployment and human decisions.",
      },
      {
        title: "Build a comb-shaped profile",
        link: {
          label: "Open the Comb-Shaped Assessment",
          url: "/episodes/ep010/slides?slide=comb-builder",
        },
        body: "Compare broad engineering knowledge with real competency depth in the five skill groups.",
      },
      {
        title: "Explore emerging roles",
        link: {
          label: "Open the Emerging Roles Career Explorer",
          url: "/episodes/ep010/slides?slide=job-titles",
        },
        body: "Read role requirements by responsibilities, not by a limiting stack title.",
      },
      {
        title: "Plan the next 100 hours",
        link: {
          label: "Open the 100-Hour Learning Planner",
          url: "/episodes/ep010/slides?slide=next-100-hours",
        },
        body: "Convert a career direction into balanced practice, proof and a weekly milestone.",
      },
    ],
    actions: [
      {
        role: "Students & graduates",
        items: [
          "Learn foundations deeply enough to explain and debug without AI.",
          "Build one vertical slice across frontend, backend, data and tests.",
          "Record decisions and evidence, not only screenshots.",
        ],
      },
      {
        role: "Developers & seniors",
        items: [
          "Choose one agentic workflow and run it on a real bounded module.",
          "Practice independent review and specification-led verification.",
          "Strengthen domain knowledge and architecture judgment.",
        ],
      },
      {
        role: "Leads & engineering managers",
        items: [
          "Design shared review, validation and rollout standards.",
          "Measure delivery outcomes and recovery readiness.",
          "Pilot agent autonomy with named human accountability.",
        ],
      },
    ],
    resourceGroups: [
      {
        label: "AI and Agentic Engineering Foundations",
        items: [
          {
            title: "AI-native SDLC playbook",
            provider: "Anthropic",
            url: "https://claude.com/resources/articles/the-ai-native-sdlc-playbook",
            access: "Free",
          },
          {
            title: "Model Context Protocol",
            provider: "MCP project",
            url: "https://blog.modelcontextprotocol.io/posts/2026-07-28/",
            access: "Free",
          },
          {
            title: "Claude Agent Skills",
            provider: "Anthropic",
            url: "https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation",
            access: "Free",
          },
          {
            title: "GitHub Universe 2026",
            provider: "GitHub",
            url: "https://github.blog/news-insights/company-news/github-universe-2026-evolving-every-layer-of-the-stack/",
            access: "Free",
          },
          {
            title: "Azure DevOps agentic journey",
            provider: "Microsoft",
            url: "https://devblogs.microsoft.com/devops/azure-devops-and-github-start-your-agentic-journey-where-you-are/",
            access: "Free",
          },
        ],
      },
      {
        label: "Software Architecture, Research and Careers",
        items: [
          {
            title: "StrongDM Software Factory",
            provider: "StrongDM",
            url: "https://factory.strongdm.ai/",
            access: "Free",
          },
          {
            title: "AI assistance and coding skills",
            provider: "Anthropic research",
            url: "https://www.anthropic.com/research/AI-assistance-coding-skills",
            access: "Free",
          },
          {
            title: "Balancing AI tensions",
            provider: "DORA",
            url: "https://dora.dev/insights/balancing-ai-tensions/",
            access: "Free",
          },
          {
            title: "Microsoft Learn: Azure architecture",
            provider: "Microsoft",
            url: "https://learn.microsoft.com/en-us/azure/architecture/",
            access: "Free",
          },
          {
            title: "Forward Deployed Engineer",
            provider: "OpenAI careers",
            url: "https://openai.com/careers/forward-deployed-engineer-uae-abu-dhabi-uae/",
            access: "Free",
          },
        ],
      },
    ],
    finalMessage:
      "Prepare for 2027 by keeping engineering depth, increasing judgment across the stack, and making your capability visible through specifications, decisions and evidence.",
  },
};
