import type { EpisodePollDefinition } from "./types";

const polls: EpisodePollDefinition[] = [
  {
    id: "testing-handoff",
    title: "When Should Testing Start?",
    question: "When should a developer hand over a feature to the testing team?",
    options: [
      { id: "a", label: "A. When implementation is complete." },
      { id: "b", label: "B. After manually testing the main scenarios." },
      { id: "c", label: "C. When unit tests and automated checks pass." },
      {
        id: "d",
        label: "D. Validate criteria, scenarios & applicable checks.",
      },
    ],
    multiSelect: false,
    explanations: {},
  },
  {
    id: "production-go-live",
    title: "Go-Live Challenge",
    question: "Would you approve this production release?",
    options: [
      { id: "a", label: "A. Approve the production release." },
      { id: "b", label: "B. Delay the release." },
      { id: "c", label: "C. Approve a limited or staged rollout." },
      { id: "d", label: "D. Request more information before deciding." },
    ],
    multiSelect: false,
    explanations: {},
  },
];

export default polls;
