/** The one place for EP010's title, subtitle and agenda. Slides and the episode page read it from here. */
export const EP010_TITLE = "The 2027 Software Engineer";
export const EP010_TOPIC = "The Agentic SDLC Playbook";
export const EP010_SUBTITLE = "From Coding Agents to Software Factories";

/**
 * Seven topics. Each opens with a separator slide that shows `name` and the `discuss` points.
 * Each slide id carries its planned minutes; together they make 60.
 */
export const EP010_AGENDA = {
  recap: {
    name: "Nine episodes in four minutes",
    promise: "How nine episodes add up to one engineering workflow.",
    discuss: ["Where we started", "What each episode added", "What connects them tonight"],
    slides: { cover: 0.5, agenda: 0.5, "topic-recap": 0.25, "nine-episodes": 2.75 },
  },
  updates: {
    name: "2026 in one slide",
    promise: "Six AI tooling updates, and which ones change our work.",
    discuss: [
      "What changed in our tools",
      "Which update matters to us",
      "How to compare new tools",
    ],
    slides: { "topic-updates": 0.25, "updates-2026": 2.75 },
  },
  playbook: {
    name: "The Agentic SDLC Playbook",
    promise: "What agents do in each of the six stages, and what we still decide.",
    discuss: [
      "What agents do at each stage",
      "What we still decide",
      "One small example, all six stages",
    ],
    slides: {
      "topic-playbook": 0.5,
      "playbook-loop": 1.5,
      "our-example": 2,
      "plan-design": 4,
      "build-test": 5,
      "deploy-maintain": 4,
    },
  },
  factory: {
    name: "Inside a Software Factory",
    promise: "What a Software Factory is, where the idea started and whether we would trust it.",
    discuss: ["What it is", "Where the idea started", "Would we trust it?"],
    slides: { "topic-factory": 1, "factory-idea": 6, "factory-points": 8 },
  },
  roles: {
    name: "New Roles in the AI Era",
    promise: "Some of the new job titles, then the roadmap for one of them: the FDE.",
    discuss: [
      "Which job titles are new",
      "What a Forward Deployed Engineer does",
      "How to prepare for it",
    ],
    slides: { "topic-roles": 0.5, "new-roles": 2.5, "fde-path": 3 },
  },
  comb: {
    name: "The Agentic Software Engineer",
    promise: "One picture of the skills, and one to start with.",
    discuss: ["Skills every engineer shares", "Five areas to go deep in", "Your one to start with"],
    slides: { "topic-comb": 0.25, "comb-shaped": 1.75 },
  },
  challenge: {
    name: "Your First Challenge in 2027",
    promise: "Two weeks: study in Week 1, build with a coding agent in Week 2, then share.",
    discuss: ["Week 1: study", "Week 2: build with a coding agent", "Share your repo and feedback"],
    slides: {
      "topic-challenge": 0.5,
      "worxforge-case": 2.5,
      "learning-week": 4,
      "workshop-finder": 3,
      "share-project": 3,
    },
  },
} as const;

export type Ep010Segment = keyof typeof EP010_AGENDA;

/** Every on-air slide id in order, cover first. */
export const EP010_SLIDE_IDS: string[] = Object.values(EP010_AGENDA).flatMap((segment) =>
  Object.keys(segment.slides),
);

/** Slide label for a segment, such as "03 / THE AGENTIC SDLC PLAYBOOK". */
export function ep010Section(segment: Ep010Segment): string {
  const number = Object.keys(EP010_AGENDA).indexOf(segment) + 1;
  return `${String(number).padStart(2, "0")} / ${EP010_AGENDA[segment].name.toUpperCase()}`;
}
