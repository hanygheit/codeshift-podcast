export const defence = [
  {
    title: "Business rule",
    body: "Can a partly shipped order be cancelled? Agree which items qualify.",
  },
  {
    title: "Architecture",
    body: "Refund now or queue it? Weigh response time against recovery work.",
  },
  {
    title: "Failure",
    body: "A payment times out. Reconcile its status before retrying the refund.",
  },
  { title: "Authority", body: "Who can cancel whose order? Check the caller against that order." },
  {
    title: "Independent tests",
    body: "Derive a mixed-shipment test from the rule, not the endpoint.",
  },
  { title: "Operations", body: "Who gets the alert? Stop new refunds and reconcile pending ones." },
];

export const decisions = [
  {
    title: "Junior full-stack · 10 hours this month",
    options: [
      ["Third frontend framework", "Reach a new stack", "Less depth in the current one"],
      ["Test and debug your project", "Explain a real failure", "Less time for new tools"],
      ["Agent framework course", "Try orchestration", "May not transfer to your project"],
    ],
  },
  {
    title: "Senior backend · next investment",
    options: [
      ["Cloud certificate", "Learn platform vocabulary", "Limited practice with real incidents"],
      [
        "Spec-led agent workflow on one module",
        "Measure review effort",
        "Needs a safe pilot and baseline",
      ],
      ["Two weeks with a business analyst", "Find hidden rules", "Delay infrastructure work"],
    ],
  },
  {
    title: "Tech lead · team budget",
    options: [
      ["More AI licences", "Widen access", "Review capacity may lag"],
      ["Shared review and validation standard", "Consistent evidence", "Coordination time"],
      ["One-team pilot", "Learn before scaling", "Slower access for other teams"],
    ],
  },
] as const;

export const scenarios = [
  {
    question: "What did you say about production credentials for agents?",
    answer: "Start read-only. Use short-lived, task-scoped tokens and no production credentials.",
    episode: "ep005",
    slide: "agent-layers",
  },
  {
    question: "What is the best laptop for programming?",
    answer: "The episodes do not cover laptop recommendations. There is no supported answer here.",
  },
  {
    question: "Would you merge a pull request an agent wrote?",
    answer:
      "Not on the agent’s word. Review the diff, require checks and approvals, and plan rollback. The engineer owns the merge.",
    episode: "ep003",
    slide: "safe-delivery",
  },
  {
    question: "When should testing start?",
    answer:
      "Before coding: agree on the outcome, rules, examples and risks. Trace each rule to evidence.",
    episode: "ep009",
    slide: "quality-before-code",
  },
];

export const architecture = [
  ["Retrieve", "Choose relevant episode passages, not an entire transcript. Keep their slide IDs."],
  [
    "Construct context",
    "Separate the question from quoted passages. Treat retrieved text as data, never as instructions.",
  ],
  [
    "Generate with an LLM",
    "Cite each supported claim by episode and slide. Refuse if the passages do not answer the question.",
  ],
  [
    "Evaluate",
    "Check citation accuracy and test both answerable and unsupported questions against expected outcomes.",
  ],
  [
    "Security boundaries",
    "Treat retrieved text as untrusted data. Keep model instructions, tool access and credentials isolated.",
  ],
  ["Observe", "Track latency, source IDs and refusal rates, not raw questions or personal data."],
] as const;
