import type { Episode } from "./types";

const reviewToolkit = [
  {
    title: "Code Review 2.0 Checklist",
    provider: "CodeShift · reusable team checklist",
    url: "https://codeshift-podcast.lovable.app/ep007/CodeReview-2.0-Checklist.md",
    access: "Free" as const,
  },
  {
    title: "Pull Request Template",
    provider: "CodeShift · GitHub template",
    url: "https://codeshift-podcast.lovable.app/ep007/pull_request_template.md",
    access: "Free" as const,
  },
  {
    title: "AI Reviewer Prompts",
    provider: "CodeShift · seven review roles",
    url: "https://codeshift-podcast.lovable.app/ep007/AI-Reviewer-Prompts.md",
    access: "Free" as const,
  },
  {
    title: "Review Risk Matrix",
    provider: "CodeShift · risk-based review",
    url: "https://codeshift-podcast.lovable.app/ep007/Review-Risk-Matrix.md",
    access: "Free" as const,
  },
  {
    title: "Code Review 2.0 Playbook",
    provider: "CodeShift · ten-step team workflow",
    url: "https://codeshift-podcast.lovable.app/ep007/CodeReview-2.0-Playbook.md",
    access: "Free" as const,
  },
  {
    title: "Download the complete toolkit",
    provider: "CodeShift · five practical files",
    url: "https://codeshift-podcast.lovable.app/ep007/CodeReview-2.0-Toolkit.zip",
    access: "Free" as const,
  },
];

export const EP007: Episode = {
  id: "ep007",
  number: 7,
  slug: "ep007",
  title: "Code Review 2.0: Rethinking Code Review in the AI Era",
  shortTitle: "Code Review 2.0",
  scheduledDate: "2026-12-12",
  durationMinutes: 60,
  youtubeVideoId: "VsPRogprlT8",
  youtubeUrl: "https://youtube.com/live/VsPRogprlT8",
  thumbnail: "https://i.ytimg.com/vi/VsPRogprlT8/maxresdefault.jpg",
  description:
    "AI can produce code faster than teams can inspect it. Explore measurable verification, independent AI reviews and risk-based human judgment—and leave with a practical Code Review 2.0 playbook.",
  summary:
    "Move review beyond line-by-line inspection without confusing green checks for proof or giving up engineering accountability.",
  overview: [
    "Code Review 2.0: Rethinking Code Review in the AI Era",
    "A balanced discussion of code-quality evidence, independent reviewers and accountable human decisions.",
  ],
  topics: [
    "AI-Native Engineering",
    "Coding Agents",
    "Engineering Fundamentals",
    "Architecture & System Design",
    "Leadership & AI Adoption",
  ],
  audienceLevels: ["Students", "Juniors", "Seniors", "Tech Leads", "Companies"],
  tags: [
    "code review",
    "AI-generated code",
    "agentic coding",
    "software quality",
    "Uncle Bob",
    "Clean Code",
    "mutation testing",
    "test coverage",
    "static analysis",
    "engineering productivity",
    "AI-assisted development",
    "reviewer agents",
    "quality gates",
    "software engineering",
  ],
  takeaways: [
    "Treat metrics as evidence, not proof of correct requirements.",
    "Give reviewers fresh context and the original acceptance criteria.",
    "Use risk to decide how deeply a human inspects the change.",
    "Keep implementation and verification independent where practical.",
    "Name the human who owns approval, release and recovery.",
  ],
  actionItems: [
    "Write concrete acceptance examples before the next agent task.",
    "Add changed-code and mutation checks where they fit the risk.",
    "Run an independent reviewer against the requirements and diff.",
    "Set explicit human review depth for sensitive code paths.",
    "Add a rollback owner and monitoring threshold to high-risk PRs.",
  ],
  resourceIds: [],
  slides: [],
  presentationLabel: "Presentation & Resources",
  presentationCover: {
    subtitle: "Rethinking review in the AI era\nEvidence, independence, accountability",
    question: "Would you approve? Code you haven't read?",
    stages: [
      { title: "Specify", role: "Human defines the intended outcome" },
      { title: "Implement", role: "Agent writes", agent: true },
      { title: "Verify", role: "Independent review" },
      { title: "Decide", role: "Human owns risk and approval" },
    ],
  },
  resourceSlideTitles: ["Review Practice & Quality", "AI Review & Practical Toolkit"],
  brief: {
    summaryHeadline: "Verification can scale; accountability still needs an owner.",
    summary: [
      "AI-assisted implementation changes the economics of review: generated diffs can grow faster than human attention, while more checks still cannot prove that the team understood the business requirement.",
      "This episode compares line-by-line review with evidence-led verification, explains quality signals and their limits, and develops CodeShift's proposed risk-based playbook.",
      "The playbook is an editorial proposal from CodeShift, inspired by this discussion—not a framework written or endorsed by Robert C. Martin.",
    ],
    lessons: [
      {
        title: "Read quality signals skeptically",
        body: "Coverage, mutation testing, complexity and architecture checks each expose different risks; none establishes that requirements are right.",
      },
      {
        title: "Separate authoring from verification",
        body: "Use fresh reviewer context, evidence-based findings and re-review after fixes; independent models add perspective, not certainty.",
      },
      {
        title: "Review by risk",
        body: "Scale human inspection to impact, sensitivity, reversibility, blast radius and confidence in automated checks.",
      },
      {
        title: "Leave with a usable process",
        body: "Apply the ten-step CodeShift playbook, reviewer prompts, PR template and risk matrix to a real change.",
      },
      {
        title: "Modernize systems without assuming equivalence",
        body: "Use explicit behavioral specifications, characterization tests, differential testing and incremental migration.",
      },
    ],
    actions: [
      {
        role: "Developers",
        items: [
          "Write acceptance criteria with boundary examples before implementation.",
          "Inspect changed behavior, assertions and surviving mutants—not just totals.",
          "Ask an independent reviewer to report evidence and unreviewed areas.",
        ],
      },
      {
        role: "Reviewers & Tech Leads",
        items: [
          "Classify risk before choosing review depth or required specialists.",
          "Compare quality measures with a baseline and investigate regressions.",
          "Name approval ownership, rollback steps and monitoring thresholds.",
        ],
      },
      {
        role: "Teams using coding agents",
        items: [
          "Separate implementation permissions and context from review context.",
          "Keep the original requirements visible to reviewers and CI.",
          "Treat agent agreement as one input, not a correctness guarantee.",
        ],
      },
    ],
    finalMessage:
      "The goal is not to stop reading code or trust a green dashboard. Build enough independent evidence to focus human attention where risk is highest—and keep a person accountable for the decision.",
    watchLabel: "Watch Live / Replay",
    resourceGroups: [
      {
        label: "Engineering Foundations & Code Review",
        items: [
          {
            title: "Original post: “I don’t review agent-written code.”",
            provider: "Robert C. Martin · X",
            url: "https://x.com/unclebobmartin/status/2044114698451476492",
            access: "Free",
          },
          {
            title: "Clean Code",
            provider: "Robert C. Martin · Pearson book",
            url: "https://www.pearson.com/en-us/subject-catalog/p/clean-code/P200000009313/9780132350884",
            access: "Subscription",
            level: "Intermediate",
          },
          {
            title: "Clean Architecture",
            provider: "Robert C. Martin · Pearson book",
            url: "https://www.pearson.com/en-us/subject-catalog/p/clean-architecture-a-craftsmans-guide-to-software-structure-and-design/P200000009335/9780134494166",
            access: "Subscription",
            level: "Intermediate",
          },
          {
            title: "Google Engineering Practices",
            provider: "Google · code review guides",
            url: "https://google.github.io/eng-practices/review/",
            access: "Free",
            level: "All levels",
          },
          {
            title: "Review Proposed Changes",
            provider: "GitHub Docs · pull requests",
            url: "https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/reviewing-proposed-changes-in-a-pull-request",
            access: "Free",
            level: "Beginner",
          },
          {
            title: "Code Coverage Best Practices",
            provider: "Google Testing Blog · coverage limits",
            url: "https://testing.googleblog.com/2020/08/code-coverage-best-practices.html",
            access: "Free",
            level: "Intermediate",
          },
          {
            title: "Stryker Mutation Testing",
            provider: "Stryker Mutator · JS and .NET",
            url: "https://stryker-mutator.io/docs/",
            access: "Free",
            level: "Intermediate",
          },
        ],
      },
      {
        label: "AI Review & Team Toolkit",
        items: [
          {
            title: "Code Review Agents Benchmark",
            provider: "Microsoft Research · bug detection",
            url: "https://www.microsoft.com/en-us/research/publication/when-should-a-software-factory-be-lights-off-benchmarking-code-review-agents-on-bug-detection/",
            access: "Free",
            level: "Advanced",
          },
          {
            title: "Copilot Code Review",
            provider: "GitHub Docs · AI review workflow",
            url: "https://docs.github.com/en/copilot/how-tos/use-copilot-agents/use-code-review",
            access: "Free tier",
            level: "All levels",
          },
          {
            title: "Copilot Agents: Responsible Use",
            provider: "GitHub Docs · oversight and limits",
            url: "https://docs.github.com/en/copilot/responsible-use/agents",
            access: "Free",
            level: "All levels",
          },
          {
            title: "Claude Code Review",
            provider: "Anthropic · review workflow",
            url: "https://code.claude.com/docs/en/code-review",
            access: "Free",
            level: "Intermediate",
          },
          {
            title: "Code Review with Codex",
            provider: "OpenAI · Codex documentation",
            url: "https://developers.openai.com/codex/guides/code-review",
            access: "Free",
            level: "Intermediate",
          },
          ...reviewToolkit,
        ],
      },
      {
        label: "Architecture & Modernization",
        items: [
          {
            title: "ArchUnit User Guide",
            provider: "TNG · architecture testing",
            url: "https://www.archunit.org/userguide/html/000_Index.html",
            access: "Free",
            level: "Intermediate",
          },
          {
            title: "Agentic Software Modernization",
            provider: "Microsoft Command Line · migration",
            url: "https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/",
            access: "Free",
            level: "Advanced",
          },
        ],
      },
    ],
    resourcesNote:
      "Publisher book pages may offer previews rather than full free access. Toolkit files are plain Markdown; the ZIP contains all five.",
  },
};
