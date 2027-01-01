import type { BriefPage } from "./executive-briefs";
import {
  HOST_INPUTS,
  categories,
  planNote,
  profileNote,
  STARTING_100_HOUR_PLANS,
  categoryKeys,
  CAREER_PROFILES,
  rankGaps,
} from "./ep010-careers";
import { decisions, defence, scenarios } from "./ep010-exercises";
import { EP010_EVIDENCE } from "./ep010-evidence";
import polls from "./polls/ep010";

export const plans = Object.values(HOST_INPUTS).map((host, i) => ({
  ...host,
  title: host.confirmed ? (i ? "Ahmed" : "Hany") : `Plan ${i ? "B" : "A"}`,
  label: host.confirmed ? "Confirmed plan" : "CodeShift draft for discussion",
}));
const exampleGaps = rankGaps(
  CAREER_PROFILES["Junior full-stack"],
  CAREER_PROFILES["Technical lead"],
);

const canvas = (
  id: string,
  title: string,
  section: string,
  entries: BriefPage["entries"],
  extra: Partial<BriefPage> = {},
): BriefPage => ({ id, title, section, layout: "canvas", entries, ...extra });

export const EP010_BRIEF: BriefPage[] = [
  canvas(
    "hired-to-do",
    "So What Exactly Are You Being Hired to Do?",
    "01 / NINE EPISODES LATER",
    [
      {
        title: "Before coding agents",
        body: "Take a ticket. Write the feature. Hand over the code.",
      },
      {
        title: "Today",
        body: "If AI can implement, review, test and deploy a feature, who decides it is right?",
      },
      {
        title: "What engineers need next",
        body: "Frame the problem, specify outcomes, judge evidence and own consequences.",
      },
    ],
    { takeaway: "CodeShift's interpretation · The job includes deciding what is worth shipping." },
  ),
  canvas(
    "time-capsule",
    "What We Said. What Actually Happened.",
    "01 / NINE EPISODES LATER",
    [
      {
        title: "EP001 · Still valid",
        body: "Code is cheaper. Judgment is not. → GitHub announced issue-to-merge work. → Show a spec, a decision and proof.",
      },
      {
        title: "EP002 · Reconsider",
        body: "Six packages; GenAI apps optional. → The foundations and programming packages merged; AI applications became a fifth group. → Use all five groups; set AI-app depth by role and goals.",
      },
      {
        title: "EP003 · More emphasis",
        body: "Generated is not verified. → Longer autonomous runs. → Set success and stop conditions before starting.",
      },
    ],
    {
      takeaway: "CodeShift's recommendation · Make judgment visible in the work you leave behind.",
    },
  ),
  canvas(
    "nine-episodes",
    "Nine Episodes. One Agentic SDLC.",
    "01 / NINE EPISODES LATER",
    [
      { title: "EP001", body: "How AI changes the SDLC", url: "/episodes/ep001" },
      { title: "EP002", body: "Skills", url: "/episodes/ep002" },
      { title: "EP003", body: "Coding agents", url: "/episodes/ep003" },
      { title: "EP004", body: "Architecture", url: "/episodes/ep004" },
      { title: "EP005", body: "Secure coding", url: "/episodes/ep005" },
      { title: "EP006", body: "Design decisions", url: "/episodes/ep006" },
      { title: "EP007", body: "Code review", url: "/episodes/ep007" },
      { title: "EP008", body: "Business analysis", url: "/episodes/ep008" },
      {
        title: "EP009 · The Code Is Done. Are We Ready to Go Live?",
        body: "Production readiness, testing and delivery",
        url: "/episodes/ep009",
      },
    ],
    { takeaway: "One system of intent, evidence, review and responsibility." },
  ),
  canvas(
    "timeline-2026",
    "2026 in Ten Dates",
    "02 / 2026 IN REVIEW",
    EP010_EVIDENCE.filter((item) => item.onAir).map((item) => ({
      title: `${item.date} · ${item.headline}`,
      body: `${item.label}: ${item.fact}\nCodeShift's interpretation: ${item.meaning}`,
      url: item.source,
    })),
  ),
  canvas(
    "evidence-agents",
    "From One Chat to a Team of Agents",
    "02 / 2026 IN REVIEW",
    [
      {
        title: "Codex app",
        body: "Run several agents at once with skills and scheduled automations.",
      },
      {
        title: "Claude Code agent teams",
        body: "A research-preview team of agents with Claude Opus 4.6.",
      },
      { title: "Antigravity 2.0", body: "Subagents, a CLI and an SDK become platform features." },
    ],
    {
      takeaway:
        "CodeShift interpretation: managing parallel work adds coordination and fresh-context review.",
    },
  ),
  canvas(
    "evidence-platforms",
    "The Plumbing Grew Up",
    "02 / 2026 IN REVIEW",
    [
      {
        title: "MCP · 28 July",
        body: "Stateless requests, extensions and tighter authorization describe an API-shaped integration protocol.",
      },
      {
        title: "Microsoft · 17–20 November",
        body: "Ignite and the Azure DevOps Copilot Code Review GA are two separate claims in the same week.",
      },
    ],
    { takeaway: "The Azure DevOps post does not mention Ignite; keep the claims separate." },
  ),
  canvas(
    "evidence-models",
    "Stronger Models. Same Question.",
    "02 / 2026 IN REVIEW",
    [
      {
        title: "GPT-6.3 Astra · 11 December",
        body: "Longer autonomous tasks make specification and stop conditions more important.",
      },
      {
        title: "Claude Opus 5.6 / Sonnet 5.6 · 21 December",
        body: "Capability rises while token prices remain the same as the previous versions.",
      },
    ],
    {
      takeaway:
        "CodeShift interpretation: better models reward clearer intent and stronger verification.",
    },
  ),
  canvas(
    "agent-stack",
    "A Prompt Is the Smallest Part",
    "02 / 2026 IN REVIEW",
    [
      { title: "Prompt", body: "The immediate request" },
      { title: "Context", body: "Schema, callers and business meaning" },
      { title: "Specification", body: "Outcomes, constraints and success conditions" },
      { title: "Skills", body: "How this team writes migrations" },
      { title: "Hooks", body: "Block edits to applied migrations" },
      { title: "Tools / MCP", body: "Database or Jira boundaries" },
      { title: "Harness", body: "Environment, steps and recovery" },
      { title: "Agents", body: "Implement, then review with fresh context" },
      { title: "Validation", body: "Tests, inspection and evidence" },
    ],
    {
      takeaway:
        "Example: add a column to customers. Context and verification decide whether it is safe.",
    },
  ),
  canvas(
    "hosts-verdict",
    "Most Useful. Most Overrated.",
    "02 / 2026 IN REVIEW",
    plans.flatMap((host, i) => [
      { title: `${i ? "Ahmed" : "Hany"} · Most useful`, body: host.usefulTool ?? "Revealed live" },
      {
        title: `${i ? "Ahmed" : "Hany"} · Most overrated`,
        body: host.overratedTool ?? "Revealed live",
      },
    ]),
    { takeaway: "These are host opinions, not evidence rankings." },
  ),
  canvas(
    "assistant-to-system",
    "From Autocomplete to Engineering System",
    "03 / BEYOND CODING",
    [
      { title: "Autocomplete", body: "Predict the next token" },
      { title: "AI chat", body: "Ask and explain" },
      { title: "Coding assistant", body: "Edit inside a project" },
      { title: "Coding agent", body: "Plan and execute bounded work" },
      { title: "Multi-agent workflow", body: "Separate implementation and review" },
      {
        title: "AI-native engineering system",
        body: "Specs, context, tools, verification and governance",
      },
    ],
    { takeaway: "Bounded autonomy grows as verification and governance grow." },
  ),
  canvas(
    "agentic-sdlc",
    "Every Stage Leaves Evidence",
    "03 / BEYOND CODING",
    [
      { title: "Plan", body: "intent.md · human frames the problem" },
      { title: "Design", body: "spec.md · human chooses trade-offs" },
      { title: "Build", body: "plan.md · agent implements a bounded change" },
      { title: "Test", body: "Failure evidence · human accepts residual risk" },
      { title: "Deploy", body: "Rollout and rollback evidence · human approves" },
      { title: "Maintain", body: "Observability and ownership · human decides next action" },
    ],
    { takeaway: "Vendor playbook, according to Anthropic." },
  ),
  canvas(
    "value-chain",
    "Your Next Bottleneck Is Not Typing",
    "03 / BEYOND CODING",
    [
      { title: "Problem", body: "Where the work creates value" },
      { title: "Requirements", body: "EP008 · ambiguous rules" },
      { title: "Architecture", body: "EP004 / EP006 · integration and trade-offs" },
      { title: "Implementation", body: "AI speeds bounded code generation" },
      { title: "Validation", body: "EP007 / EP009 · review and testing" },
      { title: "Deployment", body: "EP009 · rollout, rollback and readiness" },
      { title: "Ownership", body: "EP005 · security and accountable release" },
    ],
    {
      takeaway:
        "CodeShift's interpretation · Who checks that the faster implementation solves the right problem?",
    },
  ),
  canvas(
    "software-factory",
    "Would You Ship Code No Human Wrote or Reviewed?",
    "03 / BEYOND CODING",
    [
      {
        title: "1 · Choose the first project",
        body: "Payments service · internal report · landing page",
      },
      {
        title: "2 · Compare the models",
        body: "Anthropic playbook: human judgement above the loop. StrongDM: code and review are not human work.",
      },
      {
        title: "3 · Start with bounded risk",
        body: "Report first · landing page after human visual review · payments with human approval",
      },
    ],
    { takeaway: "Both models begin with a good specification. They differ on who says ship." },
  ),
  canvas(
    "defend-solution",
    "Can You Defend What Your Agent Built?",
    "03 / BEYOND CODING",
    defence,
    {
      labId: "defend-solution",
      subtitle:
        "Illustrative agent-built endpoint · Cancel order and refund. It compiles. Happy-path tests pass.",
      takeaway: "CodeShift's recommendation · Defend the business outcome, not just the build.",
    },
  ),
  canvas(
    "ask-codeshift",
    "Case Study: Ask CodeShift",
    "03 / BEYOND CODING",
    [
      ...scenarios.slice(0, 2).map((s) => ({
        title: s.question,
        body: s.answer,
        ...(s.episode ? { url: `/episodes/${s.episode}/slides?slide=${s.slide}` } : {}),
      })),
      {
        title: "Architecture, not running here",
        body: "Retrieve passages → build context → generate with citations or refuse → evaluate → monitor.",
      },
    ],
    {
      labId: "ask-codeshift",
      subtitle: "Planned project · Demonstration mode: prepared answer, no live AI",
      takeaway: "CodeShift's recommendation · Write both scenarios before building the search.",
    },
  ),
  canvas(
    "what-differentiates",
    "Easier to Automate. Still Worth Understanding.",
    "04 / BEYOND YOUR STACK",
    [
      {
        title: "Opening scenario",
        body: "A .NET backend developer is asked to build a React screen in two weeks with AI. Accept? What evidence should they require?",
      },
      { title: "Essential foundations", body: "Debugging · HTTP · data · testing · trade-offs" },
      {
        title: "Tasks getting easier",
        body: "Boilerplate · syntax translation · test drafts · repetitive refactors",
      },
      {
        title: "Capabilities that differentiate",
        body: "Problem framing · system judgment · domain knowledge · independent verification",
      },
    ],
    { takeaway: "Understanding remains important when less manual work is required." },
  ),
  canvas(
    "skill-shapes",
    "The T-Shape Is Not the Only Model",
    "04 / BEYOND YOUR STACK",
    [
      { title: "I-shaped", body: "One deep specialization" },
      { title: "T-shaped", body: "One depth with broad collaboration" },
      { title: "Pi-shaped", body: "Two deep specialties" },
      { title: "Comb-shaped", body: "Broad base with several connected competencies" },
    ],
    {
      takeaway: "CodeShift uses the comb-shaped model for planning, not as a claim of authorship.",
    },
  ),
  canvas(
    "comb-engineer",
    "The Comb-Shaped Engineer",
    "04 / BEYOND YOUR STACK",
    [
      { title: "Horizontal bar", body: "Broad engineering knowledge" },
      { title: "Cross-cutting band", body: "AI literacy and agentic engineering" },
      { title: "Cross-cutting band", body: "Business understanding and engineering ownership" },
    ],
    {
      takeaway: "Five groupings; eleven competency teeth; domain knowledge carries the whole bar.",
    },
  ),
  canvas(
    "six-to-five",
    "Six Packages Became Five Skill Groups",
    "04 / BEYOND YOUR STACK",
    [
      { title: "Engineering Foundations", body: "P01 + P02: know the machine and solve problems" },
      { title: "Software Development", body: "P03 broadened: build, test, review and deliver" },
      {
        title: "Agentic Coding",
        body: "P04: specs, context, skills, hooks, harnesses and verification",
      },
      {
        title: "System Design & Architecture",
        body: "P05: judgment in architecture, trade-offs and integration",
      },
      {
        title: "AI Application Development",
        body: "P06: no longer optional in the model, but depth varies by role",
      },
    ],
    { takeaway: "Know → Understand → Apply → Validate → Own." },
  ),
  canvas(
    "comb-profiles",
    "Different Teeth. Different Careers.",
    "04 / BEYOND YOUR STACK",
    [
      { title: "Student or graduate", body: "Build breadth and independent debugging" },
      { title: "Junior full-stack", body: "Apply across a vertical feature" },
      { title: "Senior backend", body: "Own reliability and data decisions" },
      { title: "AI-native engineer", body: "Own agentic engineering" },
      { title: "AI application engineer", body: "Own evaluation and AI applications" },
      { title: "Solution architect", body: "Own architecture and trade-offs" },
      { title: "Technical lead", body: "Own cross-team direction and evidence" },
    ],
    { takeaway: "Illustrative career profile by CodeShift, not a measured skill distribution." },
  ),
  canvas(
    "depth-or-dependency",
    "Is That a Skill, or Are You Borrowing It?",
    "04 / BEYOND YOUR STACK",
    [
      {
        title: "Real expertise test",
        body: "Close the AI for an hour. Explain the code and its trade-offs to a colleague.",
      },
      {
        title: "Tutor → Pair → Reviewer → Agent",
        body: "Move from learning support to delegated work only as understanding grows.",
      },
      {
        title: "Anthropic study · limits",
        body: "52 mostly junior developers; AI group 50% vs hand-coding 67%; understanding groups had 2–7 people.",
      },
    ],
    {
      takeaway:
        "CodeShift interpretation: AI can support understanding, but evidence of independent judgment matters.",
    },
  ),
  canvas(
    "comb-builder",
    "What Shape Are You?",
    "04 / BEYOND YOUR STACK",
    [
      { title: "Static example", body: "Junior full-stack compared with Technical Lead" },
      { title: "Largest gaps", body: exampleGaps.map((g) => `${g.name} +${g.gap}`).join(" · ") },
      { title: "Next focus", body: "Close the most weighted gaps through a real bounded project" },
    ],
    { labId: "comb-builder", takeaway: profileNote },
  ),
  canvas(
    "three-ai-skills",
    "Knowing AI Is Not the Same as Engineering AI",
    "04 / BEYOND YOUR STACK",
    [
      { title: "Using AI", body: "Build software with AI assistance" },
      { title: "Engineering workflows", body: "Specify, supervise and verify AI-assisted work" },
      {
        title: "Building AI products",
        body: "LLM APIs, retrieval, evaluation and production ownership",
      },
    ],
  ),
  canvas(
    "job-titles",
    "Is Your Job Title Too Small?",
    "05 / BEYOND TRADITIONAL JOB TITLES",
    [
      { title: "Stack titles", body: "Frontend · Backend · .NET · Python" },
      {
        title: "Outcome titles",
        body: "Software Engineer · Full-Stack Engineer · Product Engineer",
      },
      {
        title: "Emerging roles",
        body: "FDE · Applied AI Engineer · AI Product Engineer · AI Solutions Architect",
      },
    ],
    { takeaway: "Read the employer's responsibilities, evidence and ownership." },
  ),
  canvas(
    "guess-the-job-title",
    "Guess the Job Title",
    "05 / BEYOND TRADITIONAL JOB TITLES",
    [
      { title: "A. Technical Lead", body: "" },
      { title: "B. Forward Deployed Engineer", body: "" },
      { title: "C. Product Engineer", body: "" },
      { title: "D. Solutions Architect", body: "" },
    ],
    {
      pollId: "guess-the-job-title",
      subtitle: `${polls[0]!.question}\nEmbed closely with customer teams, understand their needs\nContribute directly in the code when progress or clarity depends on it\nMake trade-offs between scope, speed, and quality`,
      takeaway: "Illustrative role clues · compare responsibilities, not employer names.",
    },
  ),
  canvas(
    "guess-more-titles",
    "Three More. No Peeking.",
    "05 / BEYOND TRADITIONAL JOB TITLES",
    [
      {
        title: "Round 2",
        body: "Own the eval harness for the features you ship · Turn production failures into evals",
      },
      {
        title: "Round 3",
        body: "You'll own features end-to-end, from idea to production · You can distinguish between good and bad UX",
      },
      {
        title: "Round 4",
        body: "Review AI-generated code critically · prioritize correctness over coding speed",
      },
    ],
    {
      subtitle: "Illustrative role clues · guess the role family from the responsibilities.",
      takeaway: "Answer in the YouTube chat. The next slide reveals each role family.",
    },
  ),
  canvas(
    "guess-answers",
    "Titles Change. Requirements Tell You More.",
    "05 / BEYOND TRADITIONAL JOB TITLES",
    [
      {
        title: "Round 2",
        body: "Applied AI Engineer · evaluation harnesses · turns production failures into evals",
      },
      {
        title: "Round 3",
        body: "AI Product Engineer · end-to-end features · product and UX judgment",
      },
      {
        title: "Round 4",
        body: "AI-Native Software Engineer · reviews AI code · owns quality",
      },
    ],
    {
      subtitle: "Compare your guesses with the responsibilities in rounds 2–4.",
      takeaway: "Illustrative role clues · compare responsibilities, not employer names.",
    },
  ),
  canvas(
    "hiring-check",
    "Signals Behind Emerging Role Titles",
    "05 / BEYOND TRADITIONAL JOB TITLES",
    [
      {
        title: "Forward Deployed Engineer",
        body: "Customer delivery · LLM deployment · hands-on engineering",
      },
      {
        title: "Solutions Architect (.NET)",
        body: ".NET · cloud · security · messaging",
      },
      {
        title: "Backend / Full-Stack",
        body: "Distributed systems · testing · delivery",
      },
    ],
    { takeaway: "Illustrative role families · assess scope, ownership and evidence." },
  ),
  canvas(
    "first-25-hours",
    "You Have 100 Hours. Where Do the First 25 Go?",
    "06 / THE CODESHIFT 100-HOUR CHALLENGE",
    [
      { title: "A. Engineering Foundations", body: "" },
      { title: "B. Software Development", body: "" },
      { title: "C. Agentic Coding", body: "" },
      { title: "D. System Design & Architecture", body: "" },
      { title: "E. AI Application Development", body: "" },
    ],
    {
      pollId: "first-25-hours",
      subtitle: `${polls[1]!.question}\nIllustrative persona · .NET backend · 3 years · Copilot daily · 4 h/week for 25 weeks`,
    },
  ),
  canvas(
    "host-plans",
    "Two Hosts. Two Plans.",
    "06 / THE CODESHIFT 100-HOUR CHALLENGE",
    [
      ...plans.map((host) => ({
        title: `${host.title} · ${host.label}`,
        body: [
          ...Object.values(host.plan).map((hours, i) => `${hours} h · ${host.activities[i]}`),
          host.proof,
          host.shift,
        ].join("\n"),
      })),
      {
        title: "Return to the audience poll",
        body: "",
        url: "/episodes/ep010/slides?slide=first-25-hours",
      },
    ],
    { takeaway: planNote },
  ),
  canvas(
    "next-100-hours",
    "Your Next 100 Hours Matter",
    "06 / THE CODESHIFT 100-HOUR CHALLENGE",
    Object.entries(STARTING_100_HOUR_PLANS).map(([title, plan]) => ({
      title,
      body: categoryKeys.map((k) => `${categories[k]}: ${plan[k]} h`).join("\n"),
    })),
    { labId: "next-100-hours", takeaway: planNote },
  ),
  canvas(
    "career-decisions",
    "Which One Would You Pick?",
    "06 / THE CODESHIFT 100-HOUR CHALLENGE",
    decisions.map(({ title, options }) => ({
      title,
      body: options.map(([choice, gain, cost]) => `${choice}: ${gain}. Cost: ${cost}.`).join("\n"),
    })),
    {
      labId: "career-decisions",
      takeaway:
        "CodeShift's interpretation · Choose the trade-off, not a universally correct answer.",
    },
  ),
  canvas(
    "portfolio-2027",
    "Your Portfolio Should Prove More Than Your Code",
    "07 / GETTING READY FOR 2027",
    [
      { title: "Traditional portfolio", body: "Screenshots · frameworks · repository link" },
      {
        title: "2027 portfolio",
        body: "Problem · spec · architecture · decisions · agent workflow · evidence · trade-offs",
      },
    ],
    { takeaway: "EP001–EP009 links become proof points for each capability." },
  ),
  canvas(
    "first-steps",
    "Stop Collecting Tools. Start Building Capabilities.",
    "07 / GETTING READY FOR 2027",
    [
      { title: "1", body: "Choose one direction for six months" },
      { title: "2", body: "Assess yourself in the five groups without AI" },
      { title: "3", body: "Study five job listings" },
      { title: "4", body: "Pick the two largest gaps" },
      { title: "5", body: "Build one project that proves them" },
    ],
    {
      takeaway:
        "One action before next Saturday: collect five listings and identify the repeated responsibilities.",
    },
  ),
  canvas(
    "closing",
    "The Code Was Never the Whole Job.",
    "07 / GETTING READY FOR 2027",
    [
      { title: "Frame", body: "Turn a problem into a specification" },
      { title: "Judge", body: "Challenge what agents produce" },
      { title: "Integrate", body: "Design the whole system" },
      { title: "Own", body: "Make production decisions and explain them" },
    ],
    { takeaway: "Think Beyond the Code." },
  ),
];
