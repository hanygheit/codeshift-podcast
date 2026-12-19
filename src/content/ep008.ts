import type { Episode } from "./types";

export const EP008: Episode = {
  id: "ep008",
  number: 8,
  slug: "ep008",
  title: "AI Can Write the Code. Can It Understand the Business?",
  shortTitle: "Business Analysis 2.0",
  scheduledDate: "2026-12-19",
  durationMinutes: 60,
  youtubeVideoId: "hIy10Cne7rg",
  youtubeUrl: "https://youtube.com/live/hIy10Cne7rg",
  thumbnail: "https://i.ytimg.com/vi/hIy10Cne7rg/maxresdefault.jpg",
  description:
    "Hany Saad and Ahmed Mamdoh welcome guest Hazem Mohammed Amer, Business Analyst & Product Lead, for a 60-minute Arabic discussion of business analysis and AI-ready requirements. Scheduled for 7:00 PM Cairo time.",
  summary:
    "Correct code cannot compensate for the wrong business problem. Learn to question requirements before giving them to people or coding agents.",
  overview: [
    "Business Analysis 2.0 — What Every Software Engineer Should Know in the Age of AI Agents",
    "An Arabic-language discussion with guest Hazem Mohammed Amer, a former software developer and product builder.",
  ],
  topics: [
    "Engineering Fundamentals",
    "AI-Native Engineering",
    "Coding Agents",
    "Leadership & AI Adoption",
  ],
  audienceLevels: ["Students", "Juniors", "Seniors", "Tech Leads", "Companies"],
  tags: [
    "business analysis",
    "requirements",
    "user stories",
    "agentic coding",
    "product discovery",
  ],
  takeaways: [
    "Business understanding is a software engineering capability.",
    "Correct implementation does not guarantee the right outcome.",
    "Agents need explicit, testable specifications and context.",
    "Analysts, engineers and testers need shared requirements.",
    "Review requirements before implementation.",
    "Humans remain responsible for business decisions.",
  ],
  actionItems: [
    "Ask which business problem and outcome the story addresses.",
    "Separate confirmed business rules from assumptions.",
    "Document alternative flows, security and edge cases.",
    "Link each approved rule to a testable example.",
    "Name an owner for unresolved decisions.",
  ],
  resourceIds: [],
  slides: [],
  presentationLabel: "Presentation & Resources",
  presentationCover: {
    subtitle: "Business Analysis 2.0\nGuest: Hazem Mohammed Amer",
    question: "Can AI grasp the business?",
    stages: [
      { title: "Discover", role: "Understand the business problem" },
      { title: "Specify", role: "Agree on rules and examples" },
      { title: "Implement", role: "Agent", agent: true },
      { title: "Review", role: "Humans own decisions" },
    ],
  },
  resourceSlideTitles: ["Specification & AI Resources", "Agentic Engineering References"],
  brief: {
    summaryHeadline: "Build the right thing before proving the code works.",
    summary: [
      "EP007's proposed Code Review 2.0 workflow begins with a detailed user story. This episode asks how a team knows that story captures the right business problem.",
      "Guest Hazem Mohammed Amer brings experience as a software developer, product builder, business analyst and product lead.",
    ],
    lessons: [
      {
        title: "Discover the business need",
        body: "Distinguish a requested feature from the problem, stakeholders and outcome behind it.",
      },
      {
        title: "Make rules and assumptions visible",
        body: "Examine workflows, permissions, constraints, exceptions and impact before writing code.",
      },
      {
        title: "Prepare an agent-ready story",
        body: "Give coding, review and testing agents shared context, approved rules and independently testable examples.",
      },
      {
        title: "Review before implementation",
        body: "Use the proposed Requirements Review 2.0 process while keeping business and engineering owners accountable.",
      },
      {
        title: "Use the AI-ready story template",
        body: "Capture business context, rules, tests and open decisions before implementation.",
        link: {
          label: "Download the Markdown template",
          url: "/ep008/ai-ready-user-story-template.md",
        },
      },
      {
        title: "Review requirements as a team",
        body: "Use a practical checklist without treating completion as proof of correctness.",
        link: {
          label: "Download the Markdown checklist",
          url: "/ep008/requirements-review-checklist.md",
        },
      },
      {
        title: "Connect the previous episode",
        body: "Continue from the detailed user story in the proposed Code Review 2.0 workflow.",
        link: { label: "Explore EP007", url: "/episodes/ep007" },
      },
    ],
    actions: [
      {
        role: "Business analysts and product",
        items: [
          "Confirm the problem and expected value with stakeholders.",
          "Name owners for unresolved rules and decisions.",
        ],
      },
      {
        role: "Engineers and testers",
        items: [
          "Model states, permissions and failure paths.",
          "Challenge assumptions with independent acceptance examples.",
        ],
      },
      {
        role: "Teams using agents",
        items: [
          "Provide approved context and ask the agent to stop for missing decisions.",
          "Review outputs against independent business evidence.",
        ],
      },
    ],
    resourceGroups: [
      {
        label: "AI Specification & Agentic Engineering",
        items: [
          {
            title: "GitHub Spec Kit",
            provider: "GitHub · specification-driven development",
            url: "https://github.com/github/spec-kit",
            access: "Free",
          },
          {
            title: "GitHub Copilot Docs",
            provider: "GitHub · agent workflows and instructions",
            url: "https://docs.github.com/en/copilot",
            access: "Free",
          },
          {
            title: "AI Agent on Call",
            provider: "Open source · workflows and human oversight",
            url: "https://github.com/hanygheit/ai-agent-on-call",
            access: "Free",
          },
        ],
      },
    ],
    finalMessage:
      "If AI can build what we ask for, how do we make sure we're asking for the right thing?",
    watchLabel: "Watch Live / Replay",
  },
};
