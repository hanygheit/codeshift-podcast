import type { EpisodePollDefinition } from "./types";

const reviewOptions = [
  { id: "a", label: "A. Yes, automated verification can provide enough confidence." },
  { id: "b", label: "B. Partially, depending on complexity and risk." },
  { id: "c", label: "C. No, humans should review every changed line." },
  { id: "d", label: "D. I am still undecided." },
];

const polls: EpisodePollDefinition[] = [
  {
    id: "review-before",
    title: "Opening: Do You Agree with Uncle Bob?",
    question: "Do you agree with Uncle Bob’s approach?",
    options: reviewOptions,
    multiSelect: false,
    explanations: {},
  },
  {
    id: "approve-pr",
    title: "Would You Approve This Pull Request?",
    question: "Would you approve this Pull Request?",
    options: [
      { id: "a", label: "A. Approve and merge." },
      { id: "b", label: "B. Request additional tests." },
      { id: "c", label: "C. Clarify the business requirements first." },
      { id: "d", label: "D. Perform a detailed implementation review first." },
    ],
    multiSelect: false,
    explanations: {},
  },
  {
    id: "review-after",
    title: "Closing: Do You Agree with Uncle Bob?",
    question: "Do you agree with Uncle Bob’s approach?",
    options: reviewOptions,
    multiSelect: false,
    explanations: {},
    compareWith: "review-before",
  },
];

export default polls;
