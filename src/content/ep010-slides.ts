import type { BriefPage } from "./executive-briefs";
import { EP010_AGENDA, ep010Section, type Ep010Segment } from "./ep010-agenda";
import {
  EP010_WEEK_1,
  EP010_CHALLENGE_START,
  EP010_WEEK_2,
  EP010_COMMENT_TEMPLATE,
  type ChallengeStep,
} from "./ep010-challenge";

const PLAYBOOK = "https://claude.com/resources/articles/the-ai-native-sdlc-playbook";
const FACTORY = "https://factory.strongdm.ai/";
const CAREERS = "https://job-boards.greenhouse.io/anthropic/jobs/";
const COMMENTS = "https://youtube.com/live/S9jv0GSSDUo";

type Entries = BriefPage["entries"];
const page = (
  segment: Ep010Segment,
  id: string,
  title: string,
  entries: Entries,
  takeaway?: string,
  subtitle?: string,
): BriefPage => ({
  id,
  title,
  section: ep010Section(segment),
  layout: "canvas",
  entries,
  ...(takeaway ? { takeaway } : {}),
  ...(subtitle ? { subtitle } : {}),
});

/** Opens a topic: its name, and what the hosts will discuss. */
const separator = (segment: Ep010Segment): BriefPage => {
  const { name, promise, discuss } = EP010_AGENDA[segment];
  return page(
    segment,
    `topic-${segment}`,
    name,
    discuss.map((title) => ({ title, body: "" })),
    undefined,
    promise,
  );
};
/** A point for the hosts to discuss, shown at the foot of a slide. */
const discuss = (body: string) => ({ title: "Discuss", body });

const challengeEntries = (steps: ChallengeStep[]): Entries =>
  steps.flatMap(({ label, topic, task, links }) => [
    { title: `${label} · ${topic}`, body: task },
    ...links.map((link) => ({ title: link.label, body: label, url: link.url })),
  ]);

export const EP010_BRIEF: BriefPage[] = [
  page(
    "recap",
    "agenda",
    "Tonight in Seven Topics",
    Object.entries(EP010_AGENDA).map(([segment, { name, promise }]) => ({
      title: name,
      body: promise,
      url: `/episodes/ep010/slides?slide=topic-${segment}`,
    })),
  ),
  separator("recap"),
  page(
    "recap",
    "nine-episodes",
    "Nine Episodes Built One Workflow",
    [
      {
        title: "EP001 • What should developers learn now?",
        body: "Problem before code",
        url: "https://www.youtube.com/live/bJTXs9y39Lw",
      },
      {
        title: "EP002 • The New Developer Playbook",
        body: "Fundamentals first",
        url: "https://www.youtube.com/live/CohumEwctE4",
      },
      {
        title: "EP003 • From Prompt to Pull Request",
        body: "Clear, bounded tasks",
        url: "https://youtube.com/live/u114p0sd86I",
      },
      {
        title: "EP004 • Inside Software Architecture",
        body: "Who owns what",
        url: "https://youtube.com/live/GnvFox330Sg",
      },
      {
        title: "EP005 • The Code Works. Is It Secure?",
        body: "Safe data, limited access",
        url: "https://youtube.com/live/uZOfVM5zcSw",
      },
      {
        title: "EP006 • Inside the Design Review",
        body: "Design trade-offs",
        url: "https://youtube.com/live/e8a-nKB8UcQ",
      },
      {
        title: "EP007 • Code Review 2.0",
        body: "Quality you can measure",
        url: "https://youtube.com/live/VsPRogprlT8",
      },
      {
        title: "EP008 • Business Analysis 2.0",
        body: "Clear rules and examples",
        url: "https://youtube.com/live/hIy10Cne7rg",
      },
      {
        title: "EP009 • Software Testing and Project Delivery",
        body: "Evidence before release",
        url: "https://youtube.com/live/IRY9T3MclaE",
      },
    ],
    "Tonight we connect them: one request, from idea to release.",
  ),
  separator("updates"),
  page(
    "updates",
    "updates-2026",
    "Six AI Updates from 2026",
    [
      {
        title: "FEB • Codex app",
        body: "Run several coding tasks in parallel",
        url: "https://openai.com/index/introducing-the-codex-app/",
      },
      {
        title: "MAY • Google Antigravity 2.0",
        body: "Split work between specialized subagents",
        url: "https://developers.googleblog.com/all-the-news-from-the-google-io-2026-developer-keynote/",
      },
      {
        title: "NOV • GitHub Copilot Fusion",
        body: "Route work between models",
        url: "https://www.microsoft.com/en-us/thesource-developer/Event/624/route-and-orchestrate-models-with-github-copilot-fusion",
      },
      {
        title: "DEC • OpenAI Skydive",
        body: "An agent that acts on your desktop",
        url: "https://openai.com/index/meet-skydive/",
      },
      {
        title: "DEC • Anthropic Rattle",
        body: "Rust-like language to verify code. Research preview",
        url: "https://github.com/anthropics/rattle",
      },
      {
        title: "DEC • Claude Opus and Sonnet 5.6",
        body: "New models for coding agents",
        url: "https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6",
      },
      {
        title: "Timeline by @AdamHoltererer",
        body: "Supplied illustration, a third-party selection of model releases.",
        url: "/ep010/2026-timeline.webp",
      },
    ],
    "Compare new tools on the same task, with the same checks.",
  ),
  separator("playbook"),
  page(
    "playbook",
    "playbook-loop",
    "Agents Help in All Six Stages. We Decide.",
    [
      { title: "Plan", body: "What do we need?" },
      { title: "Design", body: "How will it work?" },
      { title: "Build", body: "One small task at a time" },
      { title: "Test", body: "Checked independently" },
      { title: "Deploy", body: "Anyone can run it" },
      { title: "Maintain", body: "Learn from real users" },
      {
        title: "Six stages: Anthropic, The AI-native SDLC playbook",
        body: "",
        url: PLAYBOOK,
      },
    ],
    "Maintain leads back to Plan. It is a loop, not a line.",
  ),
  page("playbook", "our-example", "Our Example: Save a Workshop for Later", [
    { title: "The app", body: "A website where people find and book workshops" },
    { title: "The user asks", body: "“I want to save a workshop for later.”" },
    {
      title: "Why we use it",
      body: "It looks like one button, but it needs all six stages",
    },
    discuss("What does “save” mean to you?"),
  ]),
  page("playbook", "plan-design", "Plan and Design: Agree on What “Save” Means", [
    { title: "Plan · Agent", body: "Asks what the unclear words mean" },
    { title: "Plan · We decide", body: "Saved is not booked" },
    { title: "Design · Agent", body: "Compares the options" },
    { title: "Design · We decide", body: "One list on all my devices" },
    discuss("I saved it on my laptop. Should I find it on my phone?"),
  ]),
  page("playbook", "build-test", "Build and Test: Small Task, Independent Check", [
    { title: "Build · Agent", body: "Connects button, API and database" },
    { title: "Build · We decide", body: "One small, complete task" },
    { title: "Test · Agent", body: "Saves twice, then refreshes" },
    { title: "Test · We decide", body: "What must never change" },
    discuss("The screen says “Saved”. Is that enough to trust it?"),
  ]),
  page("playbook", "deploy-maintain", "Deploy and Maintain: Release, Then Learn", [
    { title: "Deploy · Agent", body: "Writes the setup script" },
    { title: "Deploy · We decide", body: "When it is ready to release" },
    { title: "Maintain · Agent", body: "Groups what users tell us" },
    { title: "Maintain · We decide", body: "What to improve next" },
    discuss("Can a new colleague run your project on day one?"),
  ]),
  separator("factory"),
  page("factory", "factory-idea", "Software Factory: Specs In, Working Software Out", [
    { title: "Specification", body: "" },
    { title: "Environment", body: "" },
    { title: "Execution", body: "" },
    { title: "Evaluation", body: "" },
    { title: "Feedback", body: "" },
    {
      title: "What it is",
      body: "People write the specs. Agents build. Automatic checks decide what passes.",
    },
    {
      title: "Where it started: StrongDM",
      body: "Their AI team started in July 2025. They published their story in February 2026.",
      url: FACTORY,
    },
  ]),
  page("factory", "factory-points", "Would You Ship Code No Human Reviewed?", [
    { title: "StrongDM’s two rules", body: "“Code must not be written by humans.”" },
    { title: "StrongDM’s two rules", body: "“Code must not be reviewed by humans.”" },
    { title: "The spec becomes the real work", body: "Unclear spec, wrong software" },
    { title: "The checks must be independent", body: "Often stored outside the codebase" },
    { title: "The setup is reused", body: "New feature, same factory" },
    discuss("Which part of your work would you trust to a factory?"),
    { title: "StrongDM: Software Factories", body: "", url: FACTORY },
  ]),
  separator("roles"),
  page("roles", "new-roles", "New Job Titles Are Appearing", [
    {
      title: "Forward Deployed Engineer (FDE)",
      body: "Builds AI applications inside the customer’s own systems",
      url: `${CAREERS}5302966008`,
    },
    {
      title: "Applied AI Engineer",
      body: "Helps customers design, pilot and evaluate AI solutions",
      url: `${CAREERS}5057647008`,
    },
    {
      title: "AgentOps Engineer",
      body: "Runs approvals, permissions and metrics for agents",
      url: `${CAREERS}5392856008`,
    },
    {
      title: "Technical Deployment Lead",
      body: "Leads AI deployments from scope to production",
      url: `${CAREERS}5017903008`,
    },
    {
      title: "AI Engineer",
      body: "No. 1 on LinkedIn’s list of rising US jobs, January 2026",
      url: "https://news.linkedin.com/2026/2026-Davos-Press-Release",
    },
    {
      title: "Examples from Anthropic’s careers page and LinkedIn",
      body: "Duties differ between companies.",
    },
    discuss("Is this a new job, or the same engineer with a new title?"),
  ]),
  page("roles", "fde-path", "FDE Roadmap: From AI Basics to the Customer", [
    { title: "AI fluency", body: "For builders" },
    { title: "Claude Platform", body: "Models and the API" },
    { title: "Claude Code", body: "Daily work, then long tasks" },
    { title: "MCP and skills", body: "Connect and extend agents" },
    { title: "Delivery", body: "Scope, pilot, measure" },
    { title: "Adoption", body: "Help the company use it" },
    {
      title: "Claude FDE learning path",
      body: "Anthropic’s partner training. May need sign-in",
      url: "https://anthropic-partners.skilljar.com/path/claude-fde",
    },
    {
      title: "FDE field guide",
      body: "Public. Start here if the path is locked",
      url: "https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents",
    },
    discuss("Which step is missing from your experience?"),
  ]),
  separator("comb"),
  page("comb", "comb-shaped", "Broad Skills on Top, Deep Skills Below", [
    {
      title: "Comb-shaped skills model",
      body: "Shared engineering skills across the top, and five disciplines below: Computer Science & Programming Foundations, Core Software Development, AI Literacy & Agentic Coding, System Design & Software Architecture, Developing AI Applications.",
      url: "/ep010/Agentic-Software-Engineer.webp",
    },
    { title: "Why this picture", body: "An engineer needs more than one specialty" },
    { title: "How to read it", body: "Shared skills on top, five deep areas below" },
    discuss("Which area will you start with?"),
  ]),
  separator("challenge"),
  page(
    "challenge",
    "worxforge-case",
    "The Challenge: One App in Two Weeks",
    [
      {
        title: "Two weeks. One working application.",
        body: "Browse workshops, save a shortlist, book a place and cancel a booking.",
      },
      ...EP010_CHALLENGE_START.map((link) => ({ title: link.label, body: "", url: link.url })),
    ],
    "Workshop Finder is your own project, in your own repository. WorxForge is a reference.",
  ),
  page(
    "challenge",
    "learning-week",
    "Week 1: Study One Topic a Day",
    challengeEntries(EP010_WEEK_1),
    "One topic a day, then two days to connect the pieces. Choose the lessons you need.",
  ),
  page(
    "challenge",
    "workshop-finder",
    "Week 2: Build It with a Coding Agent",
    challengeEntries(EP010_WEEK_2),
    "Workshop Finder: browse, save, book and cancel, with fictional data. R11 is optional.",
  ),
  page(
    "challenge",
    "share-project",
    "After Two Weeks: Share Your Repo",
    [
      ...EP010_COMMENT_TEMPLATE.split("\n").map((line) => {
        const [title, body] = line.split(": ");
        return { title: title!, body: body! };
      }),
      {
        title: "Get the full challenge",
        body: "Handout, links, prompt, checklist and comment template",
        url: "/episodes/ep010#challenge",
      },
      {
        title: "Comment on EP010",
        body: "After Week 2, post a repository link that others can open",
        url: COMMENTS,
      },
    ],
    "Leave credentials and private data out of the repository.",
  ),
];
