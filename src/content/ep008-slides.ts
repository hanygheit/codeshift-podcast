import type { BriefPage } from "./executive-briefs";
import polls from "./polls/ep008";

const pollPage = (index: number): BriefPage => ({
  id: polls[index]!.id,
  title: polls[index]!.title,
  section: "AUDIENCE POLL",
  layout: "canvas",
  pollId: polls[index]!.id,
  subtitle: polls[index]!.question,
  entries: polls[index]!.options.map((option) => ({ title: option.label, body: "" })),
});

export const EP008_BRIEF: BriefPage[] = [
  {
    id: "journey",
    title: "The Episode Journey",
    section: "01 / THE CODESHIFT JOURNEY",
    layout: "flow",
    cards: true,
    entries: [
      { title: "01 / Journey", body: "From code to outcomes." },
      { title: "02 / BA", body: "Understand the business." },
      { title: "03 / Skills", body: "Ask better questions." },
      { title: "04 / AI", body: "Assist analysis." },
      { title: "05 / Stories", body: "Specify for agents." },
      { title: "06 / Workshop", body: "Compare perspectives." },
      { title: "07 / Roles", body: "Share responsibility." },
      { title: "08 / Review", body: "Validate before coding." },
    ],
  },
  {
    id: "inside-business-analysis",
    title: "What Happens Before the Ticket?",
    section: "02 / INSIDE BUSINESS ANALYSIS",
    layout: "matrix",
    cards: true,
    entries: [
      { title: "Discover", body: "Identify the problem, stakeholders and desired value." },
      { title: "Elicit", body: "Map workflows, rules, constraints and assumptions." },
      { title: "Specify", body: "Separate functional and non-functional requirements." },
      { title: "Validate", body: "Agree on examples, ownership and traceability." },
    ],
  },
  pollPage(0),
  {
    id: "engineer-toolkit",
    title: "Should Engineers Think Like Analysts?",
    section: "03 / BUSINESS ANALYSIS SKILLS",
    layout: "matrix",
    cards: true,
    entries: [
      { title: "Frame the problem", body: "Ask why the request matters." },
      { title: "Map the process", body: "Name actors, states and transitions." },
      { title: "Challenge assumptions", body: "Find gaps, ambiguity and exceptions." },
      { title: "Assess impact", body: "Explain dependencies and trade-offs." },
    ],
  },
  {
    id: "ai-and-analysis",
    title: "What Can the Team Delegate?",
    section: "04 / AI AND BUSINESS ANALYSIS",
    layout: "comparison",
    cards: true,
    entries: [
      {
        title: "AI can draft",
        body: "Summaries and questions\nProcess maps and stories\nScenarios and prototypes\nGaps and contradictions",
      },
      {
        title: "People verify",
        body: "Sources and stakeholder intent\nRules and actual workflows\nOutcomes and customer feedback\nPriorities and decisions",
      },
    ],
    takeaway: "Separate confirmed facts from generated assumptions.",
  },
  {
    id: "agent-ready-story",
    title: "From User Story to Shared Specification",
    section: "05 / AI-READY REQUIREMENTS",
    layout: "matrix",
    cards: true,
    entries: [
      { title: "Goal and context", body: "Business value, actors and domain terms." },
      { title: "Rules and flows", body: "Permissions, states and alternative paths." },
      { title: "Tests and constraints", body: "Examples, security and dependencies." },
      { title: "Scope and decisions", body: "Exclusions, open questions and owners." },
    ],
    takeaway: "An assumption repeated in code, tests and review is still an assumption.",
  },
  pollPage(1),
  {
    id: "workshop-request",
    title: "One Request, Three Perspectives",
    section: "06 / LIVE WORKSHOP · ILLUSTRATIVE",
    layout: "statement",
    entries: [
      {
        title: "Original request",
        body: "Allow customers to change their delivery address before an order is shipped.",
      },
      {
        title: "Business analyst",
        body: "What does shipped mean? What happens to fees and delivery promises?",
      },
      {
        title: "Engineer and agent",
        body: "Who may edit? What if the label prints while the customer saves?",
      },
    ],
  },
  {
    id: "workshop-comparison",
    title: "Original Story vs. Refined Story",
    section: "06 / LIVE WORKSHOP · ILLUSTRATIVE POLICY",
    layout: "comparison",
    cards: true,
    entries: [
      {
        title: "Original",
        body: "As a customer, I want to change my delivery address before shipping.\nUnclear: which changes, when, and at what cost?",
      },
      {
        title: "Refined",
        body: "As the buyer, I want to correct the apartment number on one order before its label is printed.\nThe saved profile and shipping fee stay unchanged.",
      },
    ],
  },
  {
    id: "workshop-examples",
    title: "Test the Rules, Not Just the Code",
    section: "06 / LIVE WORKSHOP · ILLUSTRATIVE POLICY",
    layout: "matrix",
    cards: true,
    entries: [
      { title: "Allowed", body: "The buyer saves before printing: only this order changes." },
      {
        title: "Blocked",
        body: "If printing wins before save, keep the address and direct the buyer to support.",
      },
      { title: "Unknown", body: "Label status cannot be verified: pause the edit." },
      { title: "Ask", body: "What evidence shows whether a limited edit solves the real problem?" },
    ],
  },
  {
    id: "future-roles",
    title: "Who Owns the Next Decision?",
    section: "07 / THE FUTURE OF BA AND ENGINEERING",
    layout: "matrix",
    cards: true,
    entries: [
      { title: "Engineers", body: "Build domain knowledge and discuss trade-offs." },
      { title: "Analysts", body: "Connect stakeholder intent and technical context." },
      { title: "Product teams", body: "Use AI to assist, not replace human decisions." },
    ],
  },
  {
    id: "requirements-review",
    title: "Requirements Review 2.0",
    section: "08 / A PROPOSED CODESHIFT WORKFLOW",
    layout: "flow",
    cards: true,
    entries: [
      { title: "Value", body: "Validate problem and outcome." },
      { title: "Rules", body: "Check completeness and constraints." },
      { title: "Impact", body: "Assess feasibility and dependencies." },
      { title: "Examples", body: "Test acceptance and edge cases." },
      { title: "Context", body: "Prepare shared agent context." },
      { title: "Ownership", body: "Name the human approver." },
    ],
    takeaway: "Review the requirement before the code review begins.",
  },
  {
    id: "closing-question",
    title: "Are We Asking for the Right Thing?",
    section: "CLOSING / HUMAN OWNERSHIP",
    layout: "statement",
    last: true,
    entries: [
      {
        title: "The business",
        body: "A correct implementation can still solve the wrong problem.",
      },
      { title: "The team", body: "Analysts, engineers and testers share the specification." },
      { title: "The decision", body: "AI can assist; humans remain accountable for the outcome." },
    ],
    takeaway: "If AI can build what we ask for, how do we ask for the right thing?",
  },
];
