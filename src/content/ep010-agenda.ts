/** The one place for EP010's title, subtitle and agenda. Slides and the episode page read it from here. */
export const EP010_TITLE = "The 2027 Software Engineer";
export const EP010_TOPIC = "The Agentic SDLC Playbook";
export const EP010_SUBTITLE = "From Coding Agents to Software Factories";

/** Seven segments. Each slide id carries its planned minutes; together they make 60. */
export const EP010_AGENDA = {
  recap: {
    name: "Nine episodes in four minutes",
    promise: "Trace our journey from learning to build with AI to understanding the whole SDLC.",
    slides: { cover: 0.5, "nine-episodes": 2.5, "one-request": 1 },
  },
  updates: {
    name: "2026 in one slide",
    promise: "Six changes in AI tooling and a practical way to compare the next update.",
    slides: { "updates-2026": 3 },
  },
  playbook: {
    name: "The Agentic SDLC Playbook",
    promise: "Follow one request across six stages and see what each stage produces.",
    slides: {
      "playbook-loop": 1,
      "stage-plan": 2,
      "stage-design": 2,
      "stage-build": 3,
      "stage-test": 3,
      "stage-deploy": 3,
      "stage-maintain": 3,
    },
  },
  factory: {
    name: "Inside a Software Factory",
    promise: "Explore how a reusable environment turns a specification into working software.",
    slides: {
      "factory-idea": 2,
      "factory-specification": 3,
      "factory-environment": 3,
      "factory-execution": 2,
      "factory-evaluation": 3,
      "factory-reuse": 2,
    },
  },
  roles: {
    name: "Emerging AI roles and the FDE learning path",
    promise: "Take a customer problem from the first conversation to a measurable pilot.",
    slides: { "fde-customer": 2.5, "fde-pilot": 2, "fde-path": 1.5 },
  },
  comb: {
    name: "The Agentic Software Engineer",
    promise: "Use the original comb to choose one unfamiliar part of the application.",
    slides: { "comb-shaped": 2 },
  },
  challenge: {
    name: "Your First Challenge in 2027",
    promise: "Study in Week 1. Define and build Workshop Finder with a coding agent in Week 2.",
    slides: {
      "worxforge-case": 3,
      "learning-week": 4,
      "workshop-finder": 2,
      "copilot-prompt": 2,
      "share-project": 2,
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
