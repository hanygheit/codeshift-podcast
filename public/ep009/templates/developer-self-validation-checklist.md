# Developer Self-Validation Checklist

Use for a feature handoff or pull request. Tailor checks to impact and architecture; a checked box is
evidence only when the result or link is recorded.

## Requirements and behavior

- [ ] I can explain the business objective and decision owner.
- [ ] I checked each acceptance criterion and recorded the result.
- [ ] I tested the main path, alternatives, boundaries and failure states.
- [ ] I considered retry, duplicate, concurrency and partial-completion behavior.
- [ ] I separated confirmed rules from assumptions and escalated open decisions.
- [ ] I linked important requirements to tests and evidence.

## Tests and quality

- [ ] Unit tests cover changed rules and meaningful boundaries.
- [ ] Relevant component, API, integration or end-to-end checks ran.
- [ ] Assertions verify outcomes and invariants, not only implementation details.
- [ ] I reviewed coverage gaps; coverage percentage is not the exit criterion.
- [ ] I considered mutation testing where risk and tooling justify it.
- [ ] I recorded the command, environment and result for required checks.

## Security, privacy and operations

- [ ] Authorization is enforced at the correct boundary.
- [ ] Errors, retries, timeouts and cancellation preserve consistent state.
- [ ] Test data is synthetic or approved and contains no secrets.
- [ ] Logs avoid credentials and sensitive personal data.
- [ ] Relevant performance, resilience, accessibility and security risks are covered.
- [ ] Monitoring, audit evidence and operational ownership are clear.

## AI-generated work

- [ ] I inspected generated implementation, tests, dependencies and permissions.
- [ ] I checked tests against original requirements, not only the code they were generated from.
- [ ] I independently checked important assumptions and failure modes.
- [ ] I understand each remaining limitation and can explain the change without the assistant.

## Handoff

- [ ] Review scope, known defects, risk and changed behavior are described.
- [ ] The testing owner receives reproducible setup and evidence.
- [ ] Required reviewers, release gates and rollback owner are identified.
- [ ] I did not claim checks passed without running them.

**Unresolved risks / follow-up:** [Risk, owner, due date]

**Evidence links / commands:** [Results, build, test report]
