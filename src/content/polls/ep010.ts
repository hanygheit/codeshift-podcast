import type { EpisodePollDefinition } from "./types";

const polls: EpisodePollDefinition[] = [
  {
    id: "guess-the-job-title",
    archived: true,
    title: "Guess the Job Title",
    question: "Which job is this?",
    options: [
      { id: "a", label: "A. Technical Lead" },
      { id: "b", label: "B. Forward Deployed Engineer" },
      { id: "c", label: "C. Product Engineer" },
      { id: "d", label: "D. Solutions Architect" },
    ],
    multiSelect: false,
    correctOptionIds: ["b"],
    explanations: {
      a: "A technical lead can face delivery trade-offs, but this clue is about embedding with customer teams and contributing directly during an engagement.",
      b: "Forward Deployed Engineer fits: OpenAI Abu Dhabi; 5+ years; customer-facing delivery; production frontend/backend; LLM systems; up to 50% travel.",
      c: "Product engineers own product outcomes and build full-stack, but the three clues emphasize a customer-embedded delivery role.",
      d: "Solutions architecture can include customer-facing trade-offs and technical direction, but the OpenAI role asks for direct contribution and deployment in the field.",
    },
  },
  {
    id: "first-25-hours",
    archived: true,
    title: "The First 25 Hours",
    question: "Which skill group gets the first 25 of your 100 hours?",
    options: [
      { id: "a", label: "A. Engineering Foundations" },
      { id: "b", label: "B. Software Development" },
      { id: "c", label: "C. Agentic Coding" },
      { id: "d", label: "D. System Design & Architecture" },
      { id: "e", label: "E. AI Application Development" },
    ],
    multiSelect: false,
    explanations: {},
  },
];

export default polls;
