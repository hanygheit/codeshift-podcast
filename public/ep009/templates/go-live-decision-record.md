# Go-Live Decision Record

## Release scope

- **Product / release / change:** [Name, version, change ID]
- **Planned window and rollout:** [When, cohort, region, flags]
- **Business owner:** [Role]
- **Decision owner:** [Human role authorized to accept this risk]

## Evidence reviewed

| Gate | Required evidence | Result | Source / revision | Reviewer |
|---|---|---|---|---|
| Business acceptance / UAT | [Scope-specific criteria] | [Pass / gap / N/A] | [Link] | [Role] |
| Functional / regression | [Tests and failures] | [Result] | [Link] | [Role] |
| Security / privacy / compliance | [Checks and exceptions] | [Result] | [Link] | [Role] |
| Performance / reliability | [Workload, threshold and result] | [Result] | [Link] | [Role] |
| Operations / recovery | [Monitoring and rollback evidence] | [Result] | [Link] | [Role] |

## Known risks and defects

| Item | Severity / likelihood / impact | Scope exposed | Mitigation / monitoring | Owner |
|---|---|---|---|---|
| [Risk or defect] | [Evidence, not assumption] | [Affected users / systems] | [Action] | [Role] |

## Release options considered

- [ ] Approve the stated scope.
- [ ] Delay for named evidence or remediation: [Owner and date].
- [ ] Limit exposure with staged rollout / feature flag: [Cohort and stop rule].
- [ ] Request information: [Decision needed, source and owner].
- [ ] Other: [Option and consequences].

## Mitigation and recovery

- **Deployment owner:** [Role]
- **Monitoring / alert owner:** [Role]
- **Success signals:** [Metric, baseline, threshold and window]
- **Stop / rollback criteria:** [Observable condition]
- **Rollback / disable / restore procedure:** [Link and rehearsal evidence]
- **Communication and support:** [Stakeholders and channel]

## Decision

- **Decision:** [Approve / delay / staged rollout / request information]
- **Rationale:** [Business impact, evidence, residual risk, compliance and reversibility]
- **Risk accepted by:** [Named human role; never an AI agent]
- **Decision timestamp:** [UTC timestamp]
- **Conditions / expiry / follow-up:** [Specific limit and owner]
- **Post-release review:** [When and who]

Record missing evidence honestly. A passed quality gate does not compensate for a missing business
decision or unowned recovery plan.
