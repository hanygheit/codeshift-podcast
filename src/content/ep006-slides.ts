import type { BriefPage } from "./executive-briefs";
import {
  ARCHITECTURE,
  CHALLENGE,
  DECISIONS,
  TAKEAWAYS,
  VERDICT_NOTE,
  VERDICT_POLLS,
  WARMUP_POLL,
  optionLabel,
  type DesignDecision,
  type DiscussionPoll,
} from "./ep006-design-review";

const bullets = (items: readonly string[]) => items.map((item) => `• ${item}`).join("\n");
const chapter = (n: number, label: string) => `${String(n).padStart(2, "0")} / ${label}`;

/** A poll slide: the canvas module draws the question and options on the left two thirds. */
function pollPage(id: string, section: string, poll: DiscussionPoll, title = poll.title) {
  return {
    id,
    pollId: poll.id,
    title,
    section: `${section} · LIVE POLL`,
    layout: "canvas",
    subtitle: [poll.context, poll.question].filter(Boolean).join("\n"),
    entries: poll.options.map((label, i) => ({ title: optionLabel(i, label), body: "" })),
  } satisfies BriefPage;
}

function decisionPages(decision: DesignDecision, n: number): BriefPage[] {
  const section = `${chapter(n + 2, decision.label.toUpperCase())} · DECISION ${n + 1} OF 5`;
  const discussSection = `${chapter(n + 2, decision.label.toUpperCase())} · DISCUSS`;
  return [
    {
      id: `roads-${decision.key}`,
      title: decision.question,
      section: `${section} · THE ROADS`,
      layout: "canvas",
      subtitle: decision.context,
      entries: decision.options.map((option, i) => ({
        title: optionLabel(i, option.name),
        body: [
          option.summary,
          ...option.pros.map((pro) => `+ ${pro}`),
          ...option.cons.map((con) => `− ${con}`),
        ].join("\n"),
      })),
    },
    {
      id: `decision-${decision.key}`,
      pollId: decision.key,
      title: "Which Road Would You Take?",
      section: `${section} · LIVE POLL`,
      layout: "canvas",
      subtitle: decision.question,
      entries: decision.options.map((option, i) => ({
        title: optionLabel(i, option.name),
        body: option.summary,
      })),
    },
    ...decision.discuss.map((poll) =>
      pollPage(poll.id, discussSection, poll, poll.title.replace(/^[^:]+: /, "")),
    ),
    {
      id: `road-${decision.key}`,
      title: decision.recTitle,
      section: `${chapter(n + 2, decision.label.toUpperCase())} · THE RECOMMENDED ROAD`,
      layout: "canvas",
      entries: [
        { title: "Why", body: decision.rationale },
        { title: "Revisit when", body: decision.revisit },
      ],
    },
  ];
}

export const EP006_BRIEF: BriefPage[] = [
  {
    id: "journey",
    title: "One Problem. Five Decisions. Your Vote.",
    section: "INSIDE THE DESIGN REVIEW · THE ROADMAP",
    layout: "flow",
    cards: true,
    takeaway: "Each decision: the roads, your vote, the discussion, then the recommended road.",
    entries: [
      { title: "The brief", body: "Scenario, numbers, scope and a warm-up poll" },
      ...DECISIONS.map((decision) => ({ title: decision.label, body: decision.question })),
      { title: "Verdict", body: "Your road, the recommended road, the architecture" },
    ],
  },
  {
    id: "scenario",
    title: CHALLENGE.title,
    section: `${chapter(1, "THE BRIEF")} · THE SCENARIO`,
    layout: "statement",
    entries: [
      { title: "The scenario", body: CHALLENGE.scenario },
      { title: "The goal", body: CHALLENGE.goal },
    ],
  },
  {
    id: "numbers",
    title: "The Numbers That Shape the Design",
    section: `${chapter(1, "THE BRIEF")} · THE NUMBERS`,
    layout: "flow",
    takeaway: "At peak: ~5,000 writes a second and ~430 million points a day.",
    entries: CHALLENGE.numbers.map((n) => ({ title: n.value, body: n.label })),
  },
  {
    id: "requirements",
    title: "Requirements and Scope",
    section: `${chapter(1, "THE BRIEF")} · REQUIREMENTS & SCOPE`,
    layout: "matrix",
    emphasis: 2,
    entries: [
      { title: "Must do", body: bullets(CHALLENGE.functional) },
      { title: "Must hold up", body: bullets(CHALLENGE.nonFunctional) },
      { title: "Out of scope", body: bullets(CHALLENGE.outOfScope) },
    ],
  },
  pollPage("warm-up", `${chapter(1, "THE BRIEF")} · WARM-UP · 3 MIN`, WARMUP_POLL),
  ...DECISIONS.flatMap(decisionPages),
  {
    id: "verdict",
    title: "Your Road vs. the Recommended Road",
    section: `${chapter(7, "VERDICT")} · DECISION BY DECISION`,
    layout: "canvas",
    subtitle: VERDICT_NOTE,
    entries: DECISIONS.map((decision, n) => ({
      title: `${n + 1}. ${decision.label}`,
      body: `${decision.recTitle}\nRevisit when ${decision.revisit}`,
    })),
  },
  ...VERDICT_POLLS.map((poll) =>
    pollPage(poll.id, chapter(7, "VERDICT"), poll, poll.title.replace(/^Verdict: /, "")),
  ),
  {
    id: "architecture",
    title: "The Recommended Architecture",
    section: `${chapter(7, "VERDICT")} · RECOMMENDED ARCHITECTURE`,
    layout: "canvas",
    takeaway:
      "Durable events (delivered, cancelled) take a different, durable path from live pings.",
    entries: ARCHITECTURE.map((lane) => ({
      title: lane.name,
      body: lane.nodes.map((node) => `${node.label} (${node.sub})`).join(" → "),
    })),
  },
  {
    id: "takeaways",
    title: "Four Takeaways",
    section: `${chapter(7, "VERDICT")} · TAKEAWAYS`,
    layout: "matrix",
    cards: true,
    entries: TAKEAWAYS.map((item) => ({ title: item.title, body: item.body })),
  },
  {
    id: "closing",
    title: "Pick the Road, Name the Trade-off",
    section: "INSIDE THE DESIGN REVIEW · THINK BEYOND THE CODE",
    layout: "statement",
    last: true,
    entries: [
      {
        title: "Every design is a set of trade-offs",
        body: "Start with the boring road, know what you can afford to lose, and write down the number that would make you change your mind.",
      },
      { title: "Hany Saad · Ahmed Mamdoh", body: "Think Beyond the Code." },
    ],
  },
];
