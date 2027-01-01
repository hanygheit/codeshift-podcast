import type { BriefPage } from "./executive-briefs";
import { ep010Section, type Ep010Segment } from "./ep010-agenda";
import {
  EP010_WEEK_1,
  EP010_CHALLENGE_START,
  EP010_WEEK_2,
  EP010_DEMO_CHECKLIST,
  EP010_COMMENT_TEMPLATE,
  EP010_STARTER_PROMPT,
  type ChallengeStep,
} from "./ep010-challenge";

const PLAYBOOK = "https://claude.com/resources/articles/the-ai-native-sdlc-playbook";
const FACTORY = "https://factory.strongdm.ai/";
const HARNESS = "https://openai.com/index/harness-engineering/";
const EVALS = "https://www.anthropic.com/research/demystifying-evals-for-ai-agents";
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

/** Stage entries: what to ask the agent, the output, then the parts of the picture. */
const stage = (
  id: string,
  title: string,
  ask: string,
  output: string,
  picture: Entries,
  takeaway: string,
) =>
  page(
    "playbook",
    id,
    title,
    [{ title: "Ask the agent", body: ask }, { title: "Output", body: output }, ...picture],
    takeaway,
  );

const challengeEntries = (steps: ChallengeStep[]): Entries =>
  steps.flatMap(({ label, topic, task, links }) => [
    { title: `${label} · ${topic}`, body: task },
    ...links.map((link) => ({ title: link.label, body: label, url: link.url })),
  ]);

export const EP010_BRIEF: BriefPage[] = [
  page(
    "recap",
    "nine-episodes",
    "How We Got Here",
    [
      {
        title: "EP001 • What should developers learn now?",
        body: "As AI writes more code, engineers still decide what problem to solve.",
        url: "https://www.youtube.com/live/bJTXs9y39Lw",
      },
      {
        title: "EP002 • The New Developer Playbook",
        body: "Connect the fundamentals to real projects and practice explaining your choices.",
        url: "https://www.youtube.com/live/CohumEwctE4",
      },
      {
        title: "EP003 • From Prompt to Pull Request",
        body: "Give a coding agent a bounded task, context and a way to check its work.",
        url: "https://youtube.com/live/u114p0sd86I",
      },
      {
        title: "EP004 • Inside Software Architecture",
        body: "Trace a request across the system. Decide where each responsibility belongs.",
        url: "https://youtube.com/live/GnvFox330Sg",
      },
      {
        title: "EP005 • The Code Works. Is It Secure?",
        body: "Limit agent permissions and check how the application protects its data.",
        url: "https://youtube.com/live/uZOfVM5zcSw",
      },
      {
        title: "EP006 • Inside the Design Review",
        body: "Live order tracking exposed trade-offs between freshness, cost and scale.",
        url: "https://youtube.com/live/e8a-nKB8UcQ",
      },
      {
        title: "EP007 • Code Review 2.0",
        body: "We connected quality metrics to the design decisions behind a change.",
        url: "https://youtube.com/live/VsPRogprlT8",
      },
      {
        title: "EP008 • Business Analysis 2.0",
        body: "Turn business intent into clear rules, examples and acceptance criteria.",
        url: "https://youtube.com/live/hIy10Cne7rg",
      },
      {
        title: "EP009 • Software Testing and Project Delivery",
        body: "Independent tests and user acceptance connect implementation to business needs.",
        url: "https://youtube.com/live/IRY9T3MclaE",
      },
    ],
    "Each conversation added one part of the workflow. Select any episode to watch it.",
  ),
  page("recap", "one-request", "One Request, the Whole Workflow", [
    { title: "“I want to save a workshop for later.”", body: "A learner, on a workshop site" },
    { title: "What do they expect to happen?", body: "" },
    { title: "Saved is not Booked", body: "We will need that difference at every stage." },
  ]),
  page(
    "updates",
    "updates-2026",
    "Six Updates Worth a Closer Look",
    [
      {
        title: "FEB • Codex app",
        body: "Run tasks in parallel. Define the boundary of each task.",
        url: "https://openai.com/index/introducing-the-codex-app/",
      },
      {
        title: "MAY • Google Antigravity 2.0",
        body: "Use specialized subagents. Decide what context they share.",
        url: "https://developers.googleblog.com/all-the-news-from-the-google-io-2026-developer-keynote/",
      },
      {
        title: "NOV • GitHub Copilot Fusion",
        body: "Compare model routing on the same engineering task.",
        url: "https://www.microsoft.com/en-us/thesource-developer/Event/624/route-and-orchestrate-models-with-github-copilot-fusion",
      },
      {
        title: "DEC • OpenAI Skydive",
        body: "Desktop actions make permission boundaries important.",
        url: "https://openai.com/index/meet-skydive/",
      },
      {
        title: "DEC • Anthropic Rattle",
        body: "Rust-like research preview for verifying explicit contracts.",
        url: "https://github.com/anthropics/rattle",
      },
      {
        title: "DEC • Claude Opus and Sonnet 5.6",
        body: "Compare new models with the same inputs and checks.",
        url: "https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6",
      },
      {
        title: "Our example of a contract",
        body: "Saving leaves the number of available places unchanged.",
      },
      {
        title: "Timeline by @AdamHoltererer",
        body: "Supplied illustration, a third-party selection of model releases.",
        url: "/ep010/2026-timeline.webp",
      },
    ],
    "A practice for 2027: compare tools with the same task, the same input and the same checks.",
  ),
  page(
    "playbook",
    "playbook-loop",
    "“I Want to Save a Workshop for Later.”",
    [
      { title: "Plan", body: "User story and two examples" },
      { title: "Design", body: "Data model and API contract" },
      { title: "Build", body: "One working feature" },
      { title: "Test", body: "Repeatable acceptance tests" },
      { title: "Deploy", body: "Setup guide and sample data" },
      { title: "Maintain", body: "One measurable improvement" },
      {
        title: "Six stages: Anthropic, The AI-native SDLC playbook",
        body: "The workshop feature and the outputs are CodeShift's example.",
        url: PLAYBOOK,
      },
    ],
    "Each stage leaves something the next stage can use. Maintain leads back to Plan.",
  ),
  stage(
    "stage-plan",
    "Plan: What Does “Save” Mean?",
    "Surface the ambiguous terms in this request. Then confirm the meaning with a learner.",
    "User story and two examples",
    [
      { title: "Saved", body: "It is on my shortlist.\n8 places before, 8 places after" },
      { title: "Booked", body: "A place is reserved for me.\n8 places before, 7 places after" },
    ],
    "Saving creates a shortlist. It does not change capacity.",
  ),
  stage(
    "stage-design",
    "Design: Where Does the Shortlist Live?",
    "Compare browser storage and a database for this shortlist.",
    "Data model and API contract",
    [
      { title: "Profile", body: "Who is saving" },
      { title: "SavedItem", body: "Profile + workshop" },
      { title: "Booking", body: "Profile + workshop, uses a place" },
      { title: "Workshop", body: "Date and capacity" },
      { title: "Browser storage", body: "Stays on this device" },
      { title: "Database", body: "Follows the profile across devices" },
    ],
    "If I open the site on another phone, should I find what I saved?",
  ),
  stage(
    "stage-build",
    "Build: Give the Agent One Complete Task",
    "Connect the Save button to the API. Store a unique profile and workshop pair.",
    "One working feature",
    [
      { title: "Save button", body: "React" },
      { title: "API", body: "Accepts one workshop for this profile" },
      { title: "Database", body: "One row per profile and workshop" },
      { title: "Refresh", body: "The workshop still shows as saved" },
    ],
    "The task ends when the saved state survives a refresh.",
  ),
  stage(
    "stage-test",
    "Test: Check the Result and the Side Effects",
    "Give an independent test agent the rule. Save twice and reload.",
    "Repeatable acceptance tests",
    [
      { title: "Given", body: "a workshop with eight available places and an empty shortlist" },
      { title: "When", body: "I save it twice and refresh" },
      { title: "Then", body: "I see one saved item, eight available places and no new booking." },
    ],
    "One saved item is the result. An unchanged booking count is the side effect we check.",
  ),
  stage(
    "stage-deploy",
    "Deploy: Make the Setup Reproducible",
    "Prepare a setup script. Run it in an isolated demo environment.",
    "Setup guide and sample data",
    [
      { title: "1", body: "Fresh checkout" },
      { title: "2", body: "Run the setup script" },
      { title: "3", body: "Fresh database" },
      { title: "4", body: "Fictional workshops" },
      { title: "5", body: "The app runs" },
    ],
    "Can a colleague run it on the first day, without asking you?",
  ),
  stage(
    "stage-maintain",
    "Maintain: Learn from Actual Use",
    "Group anonymized feedback and show what confuses learners.",
    "One measurable improvement",
    [
      { title: "Finding", body: "Learners confuse Saved and Booked" },
      { title: "Change", body: "“Saved” becomes “Saved to your list”" },
      { title: "Measure", body: "Do fewer people ask if they are booked?" },
      { title: "Back to Plan", body: "Add a clear message and a test for it" },
    ],
    "The loop closes: what we learn in use becomes the next plan.",
  ),
  page(
    "factory",
    "factory-idea",
    "What Can We Reuse on the Next Feature?",
    [
      { title: "Specification", body: "Write the behavior once" },
      { title: "Environment", body: "Make each run reproducible" },
      { title: "Execution", body: "Keep the task small" },
      { title: "Evaluation", body: "Describe the outcome independently" },
      { title: "Feedback", body: "Preserve what the team learns" },
      {
        title: "Software Factory",
        body: "A repeatable way to turn specifications into working changes, using agents, a prepared environment and independent behavioral checks.",
      },
      {
        title: "Case study: StrongDM, Software Factories and the Agentic Moment",
        body: "The workshop example is CodeShift's adaptation.",
        url: FACTORY,
      },
    ],
    "The feature changes every time. The setup around it does not have to.",
  ),
  page(
    "factory",
    "factory-specification",
    "Specification: Write the Behavior Once",
    [
      {
        title: "Save",
        body: "The workshop is added to the shortlist.\nEvery booking stays as it was.",
      },
      {
        title: "Remove",
        body: "The workshop leaves the shortlist.\nEvery booking stays as it was.",
      },
    ],
    "Two outcomes, each with an example. The same text guides the agent and the checks.",
  ),
  page(
    "factory",
    "factory-environment",
    "Environment: Make Each Run Reproducible",
    [
      { title: "Clean workspace", body: "Every run starts the same way" },
      { title: "Fictional records", body: "Workshops, profiles, bookings" },
      { title: "Known toolchain", body: "Fixed versions" },
      { title: "Start command", body: "Run the app" },
      { title: "Test command", body: "Run the checks" },
      { title: "Feedback", body: "The exact failure, back to the agent" },
      {
        title: "A separate case: OpenAI, Harness engineering",
        body: "OpenAI's own account, not part of StrongDM's.",
        url: HARNESS,
      },
    ],
    "Harness: the workspace, tools, data and feedback an agent needs.",
  ),
  page(
    "factory",
    "factory-execution",
    "Execution: Keep the Task Small",
    [
      { title: "UI", body: "Remove button on the shortlist" },
      { title: "API", body: "Removes one saved item" },
      { title: "Data store", body: "Deletes the saved item only" },
      {
        title: "Outside this task",
        body: "Redesign the list, rename tables, change booking rules",
      },
    ],
    "The smallest complete change still crosses the UI, the API and the data store.",
  ),
  page(
    "factory",
    "factory-evaluation",
    "Evaluation: Describe the Outcome Independently",
    [
      { title: "Start", body: "I already have a booking" },
      { title: "Save", body: "The same workshop" },
      { title: "Remove", body: "From the shortlist" },
      { title: "Fact 1", body: "The shortlist is empty" },
      { title: "Fact 2", body: "My booking is unchanged" },
      {
        title: "If a check fails",
        body: "Send the precise failure to the next attempt. Keep the case as a regression test. Set a limit on repeated attempts.",
      },
      {
        title: "Anthropic, Designing evaluations for agents",
        body: "More on agent evaluations",
        url: EVALS,
      },
    ],
    "I booked, then removed the workshop from Saved. My booking should still be there.",
  ),
  page(
    "factory",
    "factory-reuse",
    "Next Feature: Group Saved Workshops by Topic",
    [
      { title: "Keep", body: "Clean workspace and toolchain" },
      { title: "Keep", body: "Fictional records and setup" },
      { title: "Keep", body: "Start and test commands" },
      { title: "Keep", body: "Feedback and regression tests" },
      { title: "New", body: "A saved workshop appears under its topic" },
      { title: "New", body: "A topic with nothing saved" },
      { title: "New", body: "Grouping leaves every booking unchanged" },
    ],
    "Keep the setup. Replace the examples that define success.",
  ),
  page(
    "roles",
    "fde-customer",
    "Who Works Alongside the Customer?",
    [
      {
        title: "A training provider keeps getting the same question",
        body: "“I saved the workshop. Is my place booked?”",
      },
      {
        title: "Forward Deployed Engineer (FDE)",
        body: "Observes the support staff with the customer and tries clearer wording first.",
      },
      {
        title: "Applied AI Engineer",
        body: "Helps design the integration and the evaluations.",
        url: "https://job-boards.greenhouse.io/anthropic/jobs/5057647008",
      },
      {
        title: "Technical Deployment Lead",
        body: "Aligns scope, stakeholders and outcome measures.",
      },
    ],
    "Examples based on current Anthropic roles. Other employers may split the work differently.",
  ),
  page(
    "roles",
    "fde-pilot",
    "From a Customer Problem to a Measurable Pilot",
    [
      {
        title: "Observe",
        body: "Record the time staff spend on a typical question, and the errors.",
      },
      { title: "Scope", body: "Draft answers only, using fictional records." },
      { title: "Evaluate", body: "Compare answers with known records, including missing ones." },
      { title: "Pilot", body: "Small group. Compare time and accuracy with the old way." },
      {
        title: "Your one-page pilot brief",
        body: "The user problem, the simplest alternative, the baseline and the result.",
      },
    ],
    "A CodeShift exercise. It is not part of Anthropic's curriculum.",
  ),
  page(
    "roles",
    "fde-path",
    "Where to Learn the FDE Role",
    [
      {
        title: "Claude Forward Deployed Engineer learning path",
        body: "Anthropic's partner training. It may ask you to sign in, and access may vary.",
        url: "https://anthropic-partners.skilljar.com/path/claude-fde",
      },
      {
        title: "FDE field guide, from idea to deployment",
        body: "Public. How Anthropic works with customers, from discovery to rollout.",
        url: "https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents",
      },
      {
        title: "Anthropic careers",
        body: "Read current role descriptions before you choose what to study.",
        url: "https://www.anthropic.com/careers/jobs",
      },
    ],
    "If the learning path asks for partner access, start with the field guide.",
  ),
  page("comb", "comb-shaped", "The Agentic Software Engineer", [
    {
      title: "Comb-shaped skills model",
      body: "Shared engineering skills across the top, and five disciplines below: Computer Science & Programming Foundations, Core Software Development, AI Literacy & Agentic Coding, System Design & Software Architecture, Developing AI Applications.",
      url: "/ep010/Agentic-Software-Engineer.webp",
    },
    {
      title: "Choose one",
      body: "Which part of Workshop Finder have you never built before?",
    },
  ]),
  page(
    "challenge",
    "worxforge-case",
    "Your First Challenge in 2027",
    [
      {
        title: "“Four students. Four weeks. One working application.”",
        body: "WorxForge README. A knowledge platform built with technical mentorship during an ITWorx internship.",
      },
      ...EP010_CHALLENGE_START.map((link) => ({ title: link.label, body: "", url: link.url })),
      {
        title: "Appendix A, p. 9",
        body: "The learning plan",
        url: "/ep010/worxforge-whitepaper-p09.jpg",
      },
      {
        title: "Appendix B, p. 10",
        body: "Videos R1 to R11",
        url: "/ep010/worxforge-whitepaper-p10.jpg",
      },
    ],
    "Two weeks: study, then build Workshop Finder with a coding agent, in your own repository.",
  ),
  page(
    "challenge",
    "learning-week",
    "Week 1 • Study",
    challengeEntries(EP010_WEEK_1),
    "One topic a day, then two days to connect the pieces. Choose the lessons you need.",
  ),
  page(
    "challenge",
    "workshop-finder",
    "Week 2 • Requirements and implementation with a coding agent",
    challengeEntries(EP010_WEEK_2),
    "Workshop Finder: browse, save, book and cancel, with fictional data. R11 is optional.",
  ),
  page(
    "challenge",
    "copilot-prompt",
    "Your Day 8 Prompt, and What Success Looks Like",
    [
      { title: "Starter prompt for your coding agent", body: EP010_STARTER_PROMPT },
      ...EP010_DEMO_CHECKLIST.map((body, i) => ({ title: `${i + 1}`, body })),
    ],
    "Copy the prompt and tick the checklist on the EP010 page.",
  ),
  page(
    "challenge",
    "share-project",
    "Share Your GitHub Repo and Feedback",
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
