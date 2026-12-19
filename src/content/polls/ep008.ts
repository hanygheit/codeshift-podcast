import type { EpisodePollDefinition } from "./types";

const polls: EpisodePollDefinition[] = [
  {
    id: "approach-user-story",
    title: "Approaching a New User Story",
    question: "How do you usually approach a new user story?",
    options: [
      { id: "a", label: "Start implementing immediately." },
      { id: "b", label: "Clarify technical details." },
      { id: "c", label: "Understand the business objective first." },
      { id: "d", label: "Review and refine requirements with stakeholders." },
    ],
    multiSelect: false,
    explanations: {},
  },
  {
    id: "agent-requirements-challenge",
    title: "Requirements for Coding Agents",
    question: "What is the biggest challenge when giving requirements to AI coding agents?",
    options: [
      { id: "a", label: "Missing business context." },
      { id: "b", label: "Ambiguous requirements." },
      { id: "c", label: "Missing edge cases and business rules." },
      { id: "d", label: "Incomplete acceptance criteria." },
      { id: "e", label: "Insufficient technical context." },
    ],
    multiSelect: false,
    explanations: {},
  },
];

export default polls;
