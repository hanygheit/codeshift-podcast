# Production Readiness Checklist

Tailor the evidence and approval bar to business impact, compliance, exposure and recoverability.
Do not use this checklist as an automatic release authorization.

## Business acceptance

- [ ] Scope and intended outcomes are approved by the business owner.
- [ ] Acceptance criteria and UAT scope are complete; any gap has an owner and decision.
- [ ] Customer communication, support and operational ownership are ready.

## Functional and non-functional evidence

- [ ] Critical behavior, boundaries, failure cases and regression risks were tested.
- [ ] Relevant API, integration, end-to-end and exploratory checks have recorded results.
- [ ] Performance and capacity evidence matches the expected workload.
- [ ] Reliability, recovery, accessibility and usability risks were reviewed as applicable.
- [ ] Security, privacy, compliance and authorization gates are satisfied.

## Known defects and residual risk

| Defect / risk | Severity and affected scope | Mitigation | Owner | Accepted by |
|---|---|---|---|---|
| [Issue] | [Evidence] | [Mitigation / none] | [Role] | [Approver / pending] |

- [ ] No unresolved blocker lacks an explicit business impact decision.
- [ ] Risk of known rare defects is understood, monitored and documented.

## Data, deployment and recovery

- [ ] Data migration, backup, compatibility and reconciliation are rehearsed.
- [ ] Deployment strategy is chosen: [standard / canary / staged / feature flag / other].
- [ ] Rollback, disablement or forward-fix path is tested and owned.
- [ ] Monitoring, alerts, dashboards and stop thresholds are in place.
- [ ] On-call, incident communications and decision authority are known.

## Approval record

- **Release scope / version:** [Release]
- **Evidence reviewed:** [Links and results; note what was not run]
- **Open decisions:** [Question, impact and owner]
- **Decision:** [Approve / delay / staged rollout / request information]
- **Decision owner and time:** [Human owner / timestamp]
- **Conditions / risk acceptance:** [Scope, mitigations, expiry or follow-up]
- **Rollback criteria:** [Observable threshold and authority]

Approval is specific to the evidence and scope above. New material changes require reassessment.
