# Code Review 2.0 — The Ten-Step Playbook

**A CodeShift proposal inspired by the episode discussion. It is not a framework authored or
endorsed by Robert C. Martin.**

The objective is not to eliminate human review or turn a dashboard into an approval oracle. Build
repeatable evidence, separate implementation from verification where practical, and direct human
attention according to risk. A failed gate returns the change to its owner; corrections require
checks and review against the new revision.

## 1. Intent and specification review

- **Owner:** Human + AI.
- **Objective:** Agree on business behavior, domain rules, exclusions, edge cases and non-functional needs.
- **Evidence:** Approved criteria with concrete inputs, expected outcomes and boundary examples.
- **Checks:** Trace each criterion to a domain rule and identify assumptions.
- **Block approval when:** A material rule is ambiguous, assumed or missing.

## 2. Implementation plan review

- **Owner:** Human + AI.
- **Objective:** Choose an approach before code makes reconsideration expensive.
- **Evidence:** Reviewed components, dependencies, data changes, integration and compatibility impact.
- **Checks:** Compare alternatives, reversibility, failure modes and risk.
- **Block approval when:** A plan breaks a boundary or hides an unreviewed migration.

## 3. Automated testing

- **Owner:** Automation.
- **Objective:** Run repeatable checks at the appropriate test levels.
- **Evidence:** Unit, integration, contract, end-to-end and regression results as applicable.
- **Checks:** Confirm required checks ran against the final revision in the expected environment.
- **Block approval when:** A required check failed, was skipped or ran on a different revision.

## 4. Test-effectiveness review

- **Owner:** Automation + human.
- **Objective:** Determine whether tests can detect meaningful defects, not merely execute code.
- **Evidence:** Changed-line and branch coverage, assertions, boundary cases, mutation results and
  independent acceptance tests.
- **Checks:** Inspect surviving mutants; derive tests from requirements rather than implementation.
- **Block approval when:** Critical behavior lacks a meaningful assertion or required scenario.

## 5. Structural-quality review

- **Owner:** Automation + AI.
- **Objective:** Keep architecture and maintainability within project baselines.
- **Evidence:** Architecture rules, complexity, duplication and quality-trend report.
- **Checks:** Compare the diff with baselines; inspect dependencies, cycles, coupling and cohesion.
- **Block approval when:** A prohibited dependency or unexplained high-risk regression remains.

## 6. Independent AI code review

- **Owner:** Dedicated reviewer agents.
- **Objective:** Inspect the change with fresh context against the original requirements.
- **Evidence:** Structured findings, locations, evidence, reviewed areas and explicit uncertainty.
- **Checks:** Separate author and reviewer; verify claims; re-review corrected code. Consider a
  different model for higher-risk work without treating agreement as proof.
- **Block approval when:** Review is self-authored, incomplete or has unresolved material findings.

## 7. Specialized quality gates

- **Owner:** Automation + AI + relevant specialists.
- **Objective:** Apply the security, performance, dependency and operational checks that fit.
- **Evidence:** Results for every applicable project-specific gate.
- **Checks:** Include accessibility, privacy, reliability and engineering standards where relevant.
- **Block approval when:** A required gate is absent, failed or accepted without an owner.

## 8. Risk-based human review

- **Owner:** Human reviewer.
- **Objective:** Set review depth from impact, sensitivity, reversibility, blast radius and evidence.
- **Evidence:** A named human decision, inspected critical paths and documented accepted risks.
- **Checks:** Resolve conflicting findings and inspect sensitive or irreversible behavior directly.
- **Block approval when:** Required expertise, approval or risk ownership is missing.

## 9. Outcome validation

- **Owner:** Human + automation.
- **Objective:** Verify the delivered behavior solves the intended user problem.
- **Evidence:** Acceptance results under realistic usage and failure scenarios.
- **Checks:** Validate compatibility, edge cases, business value and integration behavior.
- **Block approval when:** Evidence does not establish the requested outcome.

## 10. Approval, release and monitoring

- **Owner:** Human + automation.
- **Objective:** Release with named ownership, observability and a recovery path.
- **Evidence:** Approval, rollout plan, rollback strategy, monitoring thresholds and incident owner.
- **Checks:** Confirm release scope, alerts, rollout controls and recovery readiness.
- **Block approval when:** No accountable approver, rollback path or operational owner exists.

## Review finding format

For each finding record **severity, file and line, specific concern, evidence, impact, reproduction
or failing test where possible, recommended correction, confidence and remaining uncertainty**.
List unreviewed areas and rejected findings with reasons. Never invent issues to fill a report.

## Keep the loop honest

Metrics describe selected signals, not universal software quality. Compare against a baseline,
account for test strength and project risk, and revisit thresholds when the system changes. A green
result cannot supply missing requirements or guarantee production behavior.
