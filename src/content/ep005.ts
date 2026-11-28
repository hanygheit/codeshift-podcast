import type { Episode } from "./types";

export const EP005: Episode = {
  id: "ep005",
  number: 5,
  slug: "ep005",
  title: "The Code Works. Is It Secure? Secure Coding in the AI Era",
  shortTitle: "The Code Works. Is It Secure?",
  scheduledDate: "2026-11-28",
  durationMinutes: 90,
  youtubeVideoId: "uZOfVM5zcSw",
  youtubeUrl: "https://youtube.com/live/uZOfVM5zcSw",
  thumbnail: "https://i.ytimg.com/vi/uZOfVM5zcSw/maxresdefault.jpg",
  description:
    "Working code is not the same as secure code. Learn what to check before you approve a pull request, especially when an AI agent wrote it: access control, secrets, database privileges, logs, the OWASP Top 10 for APIs and LLMs, and the permissions you give the agent itself.",
  summary:
    "Before you approve the next AI-written pull request, know what to check, what to ask the agent for, and what access the agent should never have.",
  overview: [
    "The Code Works. Is It Secure?",
    "Secure coding and code review when AI writes more of the code.",
  ],
  topics: ["Engineering Fundamentals", "AI-Native Engineering", "Coding Agents"],
  audienceLevels: ["Students", "Juniors", "Seniors", "Tech Leads"],
  tags: [
    "secure coding",
    "code review",
    "authorization",
    "OWASP API Security Top 10",
    "OWASP LLM Top 10",
    "AI coding agents",
    "secrets management",
    "least privilege",
  ],
  takeaways: [
    "Passing tests prove the happy path, not the wrong-user path.",
    "Decide access in the service, for this caller and this record.",
    "Secrets, DB privileges and logs are review items, not afterthoughts.",
    "AI wrote it: API Top 10. The app runs an LLM: add the LLM Top 10.",
    "Prompts ask. Hooks decide. The platform must say no.",
  ],
  actionItems: [
    "Add a test that a different user is denied access.",
    "Run the API with a least-privilege database role.",
    "Move secrets to a secret manager and rotate exposed ones.",
    "Put security requirements in the agent's brief before it codes.",
    "Review your agent's permissions, tokens and hooks this week.",
  ],
  resourceIds: [],
  slides: [],
  presentationLabel: "Presentation & Resources",
  presentationCover: {
    subtitle: "Secure Coding in the AI Era\nTests prove it works. Security asks for whom.",
    question: "The Code Works. Is It Secure?",
    stages: [
      { title: "Brief", role: "Human sets the security requirements" },
      { title: "Generate", role: "AI agent writes code and tests", agent: true },
      { title: "Review", role: "Human checks the evidence" },
      { title: "Enforce", role: "CI and platform permissions decide" },
    ],
  },
  resourceSlideTitles: ["Official Security References", "Incidents & Further Reading"],
  livePolls: {
    "poll-spot-the-bugs": { slug: "ep005-spot-the-bugs", challenge: "spot-the-bugs" },
    "poll-spot-the-bugs-final": {
      slug: "ep005-spot-the-bugs-final",
      compareWith: "ep005-spot-the-bugs",
      challenge: "spot-the-bugs",
    },
  },
  brief: {
    summaryHeadline: "The engineer still owns the security decision.",
    summary: [
      "EP004 followed an e-commerce order from client to API to database; EP005 asks what the system must prevent and what evidence proves it.",
      "EP003 got agent work to a reviewable PR. This episode adds the security bar that PR must clear.",
    ],
    lessons: [
      {
        title: "From system design to secure design",
        body: "Mark where identity is established, where access is decided and which credentials reach the data.",
      },
      {
        title: "Real incidents, real decisions",
        body: "Four public incidents and the engineering decision each one should change.",
      },
      {
        title: "Bad practice → best practice",
        body: "Passwords, secrets, DB roles, SQL, authorization and logs, with the evidence a reviewer should ask for.",
      },
      {
        title: "OWASP Top 10 for APIs and for LLMs",
        body: "What each list covers, and which one applies when AI wrote the code or when the app runs an LLM.",
      },
      {
        title: "Brief it, review it, bound it",
        body: "Give the agent security requirements, verify its work independently and limit what it can touch.",
        link: { label: "AI Agent On-Call", url: "https://ai-agent-on-call.lovable.app/" },
      },
    ],
    actions: [
      {
        role: "Developers",
        items: [
          "Add a test that a different user is denied access.",
          "Run the API with a least-privilege database role.",
          "Move secrets to a secret manager and rotate exposed ones.",
        ],
      },
      {
        role: "Reviewers & Tech Leads",
        items: [
          "Ask who can call the endpoint and whose data they can change.",
          "Inspect credentials, database privileges and logs.",
          "Verify evidence independently of the agent's own tests.",
        ],
      },
      {
        role: "Teams using AI agents",
        items: [
          "Put security requirements in the agent's brief before it codes.",
          "Review your agent's permissions, tokens and hooks this week.",
          "Check what reaches logs, prompts or an AI tool.",
        ],
      },
    ],
    finalMessage:
      "When AI writes the code, the engineer still owns the security decision. Before you approve, be ready to say who can use it, what it must prevent, and what evidence convinced you.",
    watchLabel: "Watch Live / Replay",
    resourceGroups: [
      {
        label: "Official Security References",
        items: [
          {
            title: "API Security Top 10 (2023)",
            provider: "OWASP · API security",
            url: "https://owasp.org/API-Security/editions/2023/en/0x11-t10/",
            access: "Free",
          },
          {
            title: "LLM Top 10 (2025)",
            provider: "OWASP · LLM applications",
            url: "https://genai.owasp.org/llmrisk/",
            access: "Free",
          },
          {
            title: "Agentic Applications Top 10",
            provider: "OWASP · Agentic security",
            url: "https://genai.owasp.org/2025/12/09/owasp-top-10-for-agentic-applications-the-benchmark-for-agentic-security-in-the-age-of-autonomous-ai/",
            access: "Free",
          },
          {
            title: "Password Storage",
            provider: "OWASP · Cheat sheet",
            url: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html",
            access: "Free",
          },
          {
            title: "Database Security",
            provider: "OWASP · Cheat sheet",
            url: "https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html",
            access: "Free",
          },
        ],
      },
      {
        label: "Incidents & Further Reading",
        items: [
          {
            title: "Amazon Q Security Bulletin",
            provider: "AWS · AWS-2025-015",
            url: "https://aws.amazon.com/security/security-bulletins/AWS-2025-015/",
            access: "Free",
          },
          {
            title: "Keeping Passwords Secure",
            provider: "Meta · 2019",
            url: "https://about.fb.com/news/2019/03/keeping-passwords-secure/",
            access: "Free",
          },
          {
            title: "Replit's Response",
            provider: "The Register · 2025",
            url: "https://www.theregister.com/2025/07/22/replit_saastr_response/",
            access: "Free",
          },
          {
            title: "Before an AI Agent on Call",
            provider: "Hany Saad · Talk",
            url: "https://ai-agent-on-call.lovable.app/",
            access: "Free",
          },
          {
            title: "AI Agent On-Call",
            provider: "Companion · Agent permissions & safe operation",
            url: "https://ai-agent-on-call.lovable.app/",
            access: "Free",
            showDuplicateUrl: true,
          },
          {
            title: "AI Agent on Call",
            provider: "Hany Saad · Repository",
            url: "https://github.com/hanygheit/ai-agent-on-call",
            access: "Free",
          },
          {
            title: "The 20 Rules",
            provider: "Hany Saad · Guide",
            url: "https://github.com/hanygheit/ai-agent-on-call/blob/main/docs/the-20-rules.md",
            access: "Free",
          },
        ],
      },
    ],
  },
};
