# Code Review 2.0 — Pull Request Checklist

Use this as a starting point, then adapt it to your system, risk policy and regulatory obligations.
Passing every checkbox is evidence to consider; it is not proof that the change is correct.

## Intent and plan

- [ ] Business intent, acceptance criteria, domain rules and exclusions are explicit.
- [ ] Boundary cases and non-functional requirements have concrete examples.
- [ ] The affected components, dependencies, data changes and compatibility impact are understood.
- [ ] A reviewer agreed to the implementation plan before high-impact work began.

## Verification

- [ ] Required unit, integration, contract, end-to-end and regression checks ran on this revision.
- [ ] Assertions verify expected behavior, not just execution or non-null results.
- [ ] Changed-code and branch coverage are interpreted against the baseline.
- [ ] Mutation results and surviving mutants were reviewed where mutation testing is appropriate.
- [ ] Independent acceptance tests cover requirements and boundary conditions.

## Structure and specialist gates

- [ ] Dependency direction, architecture rules, complexity and duplication are within project policy.
- [ ] New dependencies and generated files are understood and intentionally included.
- [ ] Security, privacy, performance, accessibility and operational checks were applied where relevant.
- [ ] Findings from independent reviewers have evidence, severity, location and disposition.
- [ ] Corrections were re-reviewed against the new diff.

## Human decision and release

- [ ] Human review depth reflects business impact, sensitivity, reversibility and blast radius.
- [ ] A qualified person inspected critical implementation paths directly.
- [ ] The behavior was checked against the real business outcome and realistic failure cases.
- [ ] Accepted risks have an owner and rationale.
- [ ] Approval ownership, rollout, rollback, monitoring thresholds and incident ownership are clear.

## Decision

- [ ] Approve — evidence and risk are acceptable.
- [ ] Request changes — a required gate or material finding remains unresolved.
- [ ] Hold — clarify requirements, involve a specialist or gather missing evidence first.

**Approver:** _Name_

**Revision reviewed:** _Commit or PR revision_

**Accepted risks / follow-up:** _List them or write "None"._
