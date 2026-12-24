# AI-Ready User Story & Acceptance Criteria

Copy this file and replace every bracketed prompt. Keep confirmed facts separate from assumptions.
The business owner—not an AI agent—approves business rules and unresolved decisions.

## Business objective

- **Problem to solve:** [What user or business problem exists?]
- **Who experiences it:** [Actors, affected groups, permissions]
- **Desired outcome:** [Observable value; avoid implementation targets]
- **Evidence of success:** [Measure, source, owner and observation window]
- **Decision owner:** [Name or role]

## Story

As a **[user or stakeholder]**, I want **[capability]**, so that **[business outcome]**.

## Functional requirements

- [Required behavior]
- [State transitions and allowed actors]
- [What the system must never do]

## Non-functional requirements

| Attribute | Requirement | Evidence / threshold | Owner |
|---|---|---|---|
| Performance | [Workload and latency] | [Measurement and threshold] | [Role] |
| Reliability | [Failure and recovery objective] | [Observable evidence] | [Role] |
| Security / privacy | [Data, access and retention rules] | [Verification method] | [Role] |
| Accessibility / usability | [Applicable user needs] | [Review or test] | [Role] |

## Business rules

| ID | Confirmed rule | Source / approver | Open question |
|---|---|---|---|
| BR-01 | [Rule in precise language] | [Source] | [None or question + owner] |

## Acceptance criteria

Use observable examples; state preconditions, action, result and relevant persisted evidence.

### AC-01 — [Behavior]

- **Given:** [Starting state and permissions]
- **When:** [Action or event]
- **Then:** [User-visible outcome]
- **And:** [Data, audit or side-effect invariant]

### AC-02 — [Alternative or boundary behavior]

- **Given:** [Boundary or alternative state]
- **When:** [Action]
- **Then:** [Expected behavior]

## Edge cases and failure scenarios

- [Minimum, maximum, empty or malformed input]
- [Retry, duplicate request, timeout or partial failure]
- [Concurrent update and ordering]
- [Permission denied, stale state or unavailable dependency]
- [Recovery, reconciliation and customer communication]

## Security and privacy

- **Data classification:** [Synthetic / internal / confidential / regulated]
- **Authentication and authorization:** [Who can do what and where enforced]
- **Secrets and logs:** [What must not enter prompts, fixtures or logs]
- **Retention / deletion:** [Approved rules]
- **Threats to consider:** [Abuse, replay, injection, privilege escalation]

## Dependencies and constraints

- [Upstream / downstream system, owner and contract]
- [Migration, feature flag, operational or legal dependency]
- [Rollout, rollback and compatibility constraints]

## Testability and traceability

- **Stable test seams / observability:** [Interfaces, events, metrics, audit records]
- **Safe synthetic data:** [Fixture plan; never paste real credentials or customer data]
- **Requirement → test → result links:** [IDs or location]
- **Independent validation owner:** [Role]
- **Entry / exit evidence:** [Conditions for handoff and acceptance]

## Assumptions and decisions

| Statement | Confirmed or assumption | Owner | Due date / evidence |
|---|---|---|---|
| [Statement] | [Status] | [Role] | [Date or source] |
