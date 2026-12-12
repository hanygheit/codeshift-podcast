export interface ReviewStep {
  id: string;
  title: string;
  owner: string;
  objective: string;
  evidence: string;
  checks: string;
  blockWhen: string;
}

export const REVIEW_STEPS: ReviewStep[] = [
  {
    id: "intent",
    title: "Intent & specification",
    owner: "Human + AI",
    objective: "Agree on business behavior, scope, exclusions and non-functional needs.",
    evidence: "Approved criteria with concrete examples and edge cases.",
    checks: "Trace each criterion to a domain rule, example and expected outcome.",
    blockWhen: "A material rule is ambiguous, assumed or missing.",
  },
  {
    id: "plan",
    title: "Implementation plan",
    owner: "Human + AI",
    objective: "Choose an approach before code changes make it expensive to reconsider.",
    evidence: "Reviewed component, dependency, data and compatibility impact.",
    checks: "Compare alternatives, reversibility, integrations and failure modes.",
    blockWhen: "The plan breaks a boundary or hides an unreviewed migration.",
  },
  {
    id: "tests",
    title: "Automated testing",
    owner: "Automation",
    objective: "Run repeatable checks at the right unit, integration and system levels.",
    evidence: "CI results for relevant unit, contract, integration and regression suites.",
    checks: "Confirm the checks ran against the final revision and expected environment.",
    blockWhen: "A required check failed, was skipped or ran on a different revision.",
  },
  {
    id: "test-effectiveness",
    title: "Test effectiveness",
    owner: "Automation + human",
    objective: "Check that tests can detect meaningful defects, not just execute code.",
    evidence: "Changed-line and branch coverage, assertions, boundaries and mutation results.",
    checks: "Inspect surviving mutants and independently derive acceptance tests.",
    blockWhen: "Critical behavior lacks a meaningful assertion or required scenario.",
  },
  {
    id: "structure",
    title: "Structural quality",
    owner: "Automation + AI",
    objective: "Keep architecture and maintainability within agreed project baselines.",
    evidence: "Architecture rules, complexity, duplication and quality-trend report.",
    checks: "Compare the diff with baselines; inspect coupling, cohesion and new dependencies.",
    blockWhen: "A prohibited dependency or unexplained high-risk regression remains.",
  },
  {
    id: "independent-review",
    title: "Independent AI review",
    owner: "Dedicated reviewer agent",
    objective: "Inspect the change with fresh context against the original requirements.",
    evidence: "Structured findings, reviewed areas, evidence and explicit uncertainty.",
    checks: "Separate author and reviewer; verify findings; re-review corrected code.",
    blockWhen: "Review is self-authored, incomplete or has unresolved material findings.",
  },
  {
    id: "quality-gates",
    title: "Specialized quality gates",
    owner: "Automation + specialists",
    objective: "Apply security, performance, dependency and operational checks that fit.",
    evidence: "Results for every applicable project-specific gate.",
    checks: "Include accessibility, observability and standards where relevant.",
    blockWhen: "A required gate is absent, failed or accepted without an owner.",
  },
  {
    id: "human-review",
    title: "Risk-based human review",
    owner: "Human reviewer",
    objective: "Set review depth from impact, sensitivity, reversibility and confidence.",
    evidence: "A human decision, inspected critical paths and documented accepted risks.",
    checks: "Resolve conflicting findings; inspect sensitive or irreversible behavior directly.",
    blockWhen: "Required expertise, approval or risk ownership is missing.",
  },
  {
    id: "outcome",
    title: "Outcome validation",
    owner: "Human + automation",
    objective: "Verify the delivered behavior solves the intended user problem.",
    evidence: "Acceptance results under realistic usage and failure scenarios.",
    checks: "Test compatibility, edge cases, business value and integration behavior.",
    blockWhen: "Evidence does not establish the requested outcome.",
  },
  {
    id: "release",
    title: "Approval, release & monitoring",
    owner: "Human + automation",
    objective: "Release with named ownership, observability and a recovery path.",
    evidence: "Approval, rollback plan, monitoring thresholds and incident owner.",
    checks: "Confirm release scope, alerting, rollout controls and recovery readiness.",
    blockWhen: "No accountable approver, rollback path or operational owner exists.",
  },
];

export const REVIEW_RISKS = [
  {
    level: "LOW",
    examples: "Docs, formatting, isolated presentation changes",
    review: "CI + independent AI review; team-policy approval",
    color: "green" as const,
  },
  {
    level: "MEDIUM",
    examples: "Routine API or localized business feature",
    review: "CI + independent AI review + targeted human inspection",
    color: "teal" as const,
  },
  {
    level: "HIGH",
    examples: "Auth, payments, sensitive data, database migration",
    review: "Detailed human review + independent specialist gates",
    color: "amber" as const,
  },
  {
    level: "CRITICAL",
    examples: "Irreversible, safety-critical or destructive change",
    review: "Multiple qualified humans + controlled rollout + explicit sign-off",
    color: "rose" as const,
  },
];

export const REVIEW_RESPONSIBILITIES = [
  {
    role: "Implementation agent",
    owns: "Proposed code, tests and a change summary",
  },
  {
    role: "Independent reviewer agent",
    owns: "Evidence-based findings against requirements and diff",
  },
  {
    role: "CI / automation",
    owns: "Repeatable tests, scans, metrics and enforced gates",
  },
  {
    role: "Software engineer",
    owns: "Critical-path inspection, risk judgment and accountable approval",
  },
  {
    role: "Tech lead / architect",
    owns: "Architecture boundaries, standards and high-impact trade-offs",
  },
  {
    role: "Product / domain expert",
    owns: "Business rules, acceptance criteria and outcome validation",
  },
];

export const NEXT_PR_CHECKLIST = [
  "Are requirements and exclusions unambiguous?",
  "Was the implementation plan reviewed before coding?",
  "Did the required tests pass on this exact revision?",
  "Can tests detect meaningful defects and boundaries?",
  "Are architecture and quality metrics within baseline?",
  "Did an independent AI reviewer inspect the changed code?",
  "Did every applicable specialist gate complete?",
  "Did the required human inspect critical paths?",
  "Was the business outcome validated independently?",
  "Can the team release, monitor and recover safely?",
];
