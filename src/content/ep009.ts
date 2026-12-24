import type { Episode } from "./types";

export const EP009: Episode = {
  id: "ep009",
  number: 9,
  slug: "ep009",
  title: "The Code Is Done. Are We Ready to Go Live?",
  shortTitle: "Software Testing 2.0",
  scheduledDate: "2026-12-26",
  durationMinutes: 60,
  youtubeVideoId: "IRY9T3MclaE",
  youtubeUrl: "https://youtube.com/live/IRY9T3MclaE",
  reminderUrl: "https://youtube.com/live/IRY9T3MclaE",
  thumbnail: "https://i.ytimg.com/vi/IRY9T3MclaE/maxresdefault.jpg",
  description:
    "Software Testing 2.0 & Project Delivery in the AI Era — What Every Software Engineer Should Know. A 60-minute Arabic discussion with guest Ahmed Abdelkader, Business Analyst & Delivery Professional | Software Quality | Relationship Management. Hosted by Hany Saad and Ahmed Mamdoh; Saturday, December 26, 2026 at 7:00 PM Cairo time (UTC+2).",
  summary:
    "AI can accelerate coding and test generation; independent evidence, shared quality ownership and risk-aware release decisions still determine whether software is ready.",
  overview: [
    "Software Testing 2.0 & Project Delivery in the AI Era — What Every Software Engineer Should Know.",
    "Guest Ahmed Abdelkader brings experience across Business Analysis, Software Testing and Project Management.",
    "Arabic discussion with English technical terminology; live demonstration, audience polls and Q&A.",
    "Saturday, December 26, 2026 · 7:00 PM Cairo time (UTC+2) · 60 minutes.",
  ],
  topics: [
    "Engineering Fundamentals",
    "AI-Native Engineering",
    "Coding Agents",
    "Leadership & AI Adoption",
  ],
  audienceLevels: ["Students", "Juniors", "Seniors", "Tech Leads", "Companies"],
  tags: [
    "software testing",
    "software quality",
    "agentic SDLC",
    "AI-assisted testing",
    "project delivery",
    "production readiness",
    "risk management",
    "UAT",
  ],
  takeaways: [
    "Start quality with clear, testable business requirements.",
    "Developers validate their own work; independent testing adds evidence.",
    "Coverage is a signal, not proof that tests protect business rules.",
    "Treat AI-generated tests as hypotheses to challenge independently.",
    "Make release decisions from impact, evidence and recovery options.",
  ],
  actionItems: [
    "Trace each acceptance criterion to an independent test.",
    "Add boundary, failure, retry and concurrency scenarios.",
    "Review AI-generated code and tests against source requirements.",
    "Record residual risk, rollout, monitoring and rollback ownership.",
    "Use synthetic data when demonstrating AI-assisted testing.",
  ],
  resourceIds: [],
  slides: [],
  presentationLabel: "Presentation & Resources",
  presentationCover: {
    subtitle: "Software Testing 2.0\nQuality, evidence & release",
    question: "Ready to release?",
    stages: [
      { title: "Specify", role: "Agree on business evidence" },
      { title: "Build & test", role: "AI assists", agent: true },
      { title: "Validate", role: "Independent risk checks" },
      { title: "Release", role: "Humans own the decision" },
    ],
  },
  resourceSlideTitles: ["Testing Practice & AI", "Delivery, Evaluation & Tools"],
  brief: {
    summaryHeadline: "Working code is not the same as production-ready software.",
    summary: [
      "EP009 connects the CodeShift journey—from developer skills and agentic coding through architecture, security, design review, code review and business analysis—to independent testing and production delivery.",
      "The discussion uses an illustrative money-transfer feature to make business rules, test independence, delivery risk and go-live decisions concrete. It does not represent a real financial service.",
      "Ahmed Abdelkader's professional title is Business Analyst & Delivery Professional | Software Quality | Relationship Management. His experience spans Business Analysis, Software Testing and Project Management.",
    ],
    lessons: [
      {
        title: "Connect the Agentic SDLC",
        body: "Explore how requirements, design, implementation, independent validation and production feedback iterate together.",
        link: {
          label: "Open the complete Agentic SDLC reference",
          url: "/ep009/agentic-sdlc-reference.md",
        },
      },
      {
        title: "Quality starts with requirements",
        body: "Make business rules, exceptions, measurable criteria and testability explicit before coding.",
        link: {
          label: "Use the AI-ready story and acceptance-criteria template",
          url: "/ep009/templates/ai-ready-user-story.md",
        },
      },
      {
        title: "Test independently and by risk",
        body: "Challenge implementation assumptions with requirements-led scenarios, evidence and human review.",
        link: {
          label: "Open the independent testing agent prompt",
          url: "/ep009/templates/independent-testing-agent-prompt.md",
        },
      },
      {
        title: "Decide with release evidence",
        body: "Balance business impact, unresolved defects, validation gaps, rollout options and recovery readiness.",
        link: {
          label: "Download the go-live decision record",
          url: "/ep009/templates/go-live-decision-record.md",
        },
      },
      {
        title: "Meet the guest",
        body: "Ahmed Abdelkader — Business Analyst & Delivery Professional | Software Quality | Relationship Management. Experience across Business Analysis, Software Testing and Project Management.",
        link: {
          label: "Ahmed Abdelkader on LinkedIn",
          url: "https://www.linkedin.com/in/ahmedabdelkader1/",
        },
      },
      {
        title: "Follow the 60-minute discussion",
        body: "See the eight-section agenda, discussion prompts, poll guidance and seven-minute demo run of show.",
        link: {
          label: "Open the host and presenter guide",
          url: "/ep009/host-guide.md",
        },
      },
      {
        title: "Choose a tool for the testing job",
        body: "Compare conventional testing tools, AI-assisted features, test agents and LLM evaluation frameworks.",
        link: {
          label: "Browse the testing toolbox and learning paths",
          url: "/ep009/testing-toolbox.md",
        },
      },
      {
        title: "Prepare a team test strategy",
        body: "Choose test levels, data, environments, ownership and exit evidence according to risk.",
        link: {
          label: "Download the AI-assisted test strategy template",
          url: "/ep009/templates/ai-assisted-test-strategy.md",
        },
      },
      {
        title: "Self-validate before handoff",
        body: "Check requirements, alternative flows, security, AI-generated changes and known limitations.",
        link: {
          label: "Download the developer self-validation checklist",
          url: "/ep009/templates/developer-self-validation-checklist.md",
        },
      },
      {
        title: "Share responsibility clearly",
        body: "Map human accountability and AI assistance across each lifecycle activity.",
        link: {
          label: "Download the responsibility matrix",
          url: "/ep009/templates/agentic-sdlc-responsibility-matrix.md",
        },
      },
      {
        title: "Assess production readiness",
        body: "Review functional and operational evidence, residual risk, deployment and monitoring.",
        link: {
          label: "Download the production readiness checklist",
          url: "/ep009/templates/production-readiness-checklist.md",
        },
      },
      {
        title: "Explore the prompt library",
        body: "Use vendor-neutral prompts for analysis, design, testing, investigation and release support.",
        link: {
          label: "Open the Agentic SDLC prompt library",
          url: "/ep009/agentic-sdlc-prompts.md",
        },
      },
      {
        title: "Run the synthetic transfer demo",
        body: "See how a narrow test can pass while an independent business invariant catches an isolated defect.",
        link: {
          label: "Read the demo and run instructions",
          url: "/ep009/demo/README.md",
        },
      },
    ],
    actions: [
      {
        role: "Software engineers",
        items: [
          "Trace acceptance criteria to tests and evidence.",
          "Inspect AI-generated implementation and assertions.",
          "Document limitations and how to recover.",
        ],
      },
      {
        role: "Testers, analysts & delivery",
        items: [
          "Challenge shared assumptions with independent examples.",
          "Link requirements, risks, defects and release decisions.",
          "Agree on impact, validation scope and exit criteria.",
        ],
      },
      {
        role: "Engineering leaders",
        items: [
          "Measure delivery outcomes, not generated code volume.",
          "Remove review, approval and environment bottlenecks.",
          "Keep a named human accountable for release risk.",
        ],
      },
    ],
    resourceGroups: [
      {
        label: "Software Testing Foundations & Engineering",
        items: [
          {
            title: "CTFL Testing Syllabus",
            provider: "ISTQB · official foundation syllabus",
            url: "https://www.istqb.com/certifications/ctfl/syllabus/",
            access: "Free",
            level: "Beginner",
          },
          {
            title: "Coverage Best Practices",
            provider: "Google Testing Blog · coverage limits",
            url: "https://testing.googleblog.com/2020/08/code-coverage-best-practices.html",
            access: "Free",
            level: "Intermediate",
          },
          {
            title: "GitHub Copilot: Writing Tests",
            provider: "GitHub Docs · test generation tutorial",
            url: "https://docs.github.com/en/copilot/tutorials/write-tests",
            access: "Free tier",
            level: "Beginner",
          },
          {
            title: "Playwright Test Agents",
            provider: "Microsoft Playwright · planner, generator, healer",
            url: "https://github.com/microsoft/playwright/blob/main/docs/src/test-agents-js.md",
            access: "Free",
            level: "Intermediate",
          },
          {
            title: "Azure Test Plans",
            provider: "Microsoft Learn · manual and exploratory testing",
            url: "https://learn.microsoft.com/en-us/azure/devops/test/overview?view=azure-devops",
            access: "Free",
            level: "Intermediate",
          },
        ],
      },
      {
        label: "AI Evaluation, Mutation & Performance",
        items: [
          {
            title: "Stryker.NET",
            provider: "Stryker Mutator · .NET mutation testing",
            url: "https://github.com/stryker-mutator/stryker-net",
            access: "Free",
            level: "Intermediate",
          },
          {
            title: "Promptfoo",
            provider: "Promptfoo · LLM evaluations and red teaming",
            url: "https://github.com/promptfoo/promptfoo",
            access: "Free",
            level: "Intermediate",
          },
          {
            title: "DeepEval",
            provider: "Confident AI · open-source LLM evaluation",
            url: "https://github.com/confident-ai/deepeval",
            access: "Free",
            level: "Advanced",
          },
          {
            title: "Grafana k6",
            provider: "Grafana · open-source load testing",
            url: "https://github.com/grafana/k6",
            access: "Free",
            level: "Intermediate",
          },
          {
            title: "Apache JMeter",
            provider: "Apache · performance and load testing",
            url: "https://github.com/apache/jmeter",
            access: "Free",
            level: "Intermediate",
          },
        ],
      },
    ],
    resourcesNote:
      "Tool features and pricing change; the accompanying toolbox separates conventional tools, AI-assisted features, agents and LLM evaluation frameworks.",
    finalMessage:
      "Writing working code is one responsibility. Delivering reliable software is a shared responsibility.",
    watchLabel: "Watch Live / Replay",
  },
};
