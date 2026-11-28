import type { EpisodePollDefinition } from "./types";

const polls: EpisodePollDefinition[] = [
  {
    id: "agent-autonomy",
    title: "How Much Autonomy Would You Give an AI Coding Agent?",
    question: "How much autonomy would you give an AI Coding Agent on a real project today?",
    options: [
      { id: "a", label: "A — Suggest code only" },
      { id: "b", label: "B — Separate branch" },
      { id: "c", label: "C — Test & open a PR" },
      { id: "d", label: "D — Auto-merge within limits" },
    ],
    multiSelect: false,
    explanations: {},
  },
];

export default polls;
