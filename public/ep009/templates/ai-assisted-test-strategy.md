# AI-Assisted Test Strategy

## Scope and objective

- **Product / release / change:** [Scope]
- **Business outcomes and users:** [Outcomes and affected actors]
- **In-scope behavior:** [Features, services, data, integrations]
- **Out of scope:** [Explicit exclusions]
- **Decision owner:** [Role]

## Risk classification

| Risk | Impact | Likelihood / exposure | Detection / reversibility | Priority / owner |
|---|---|---|---|---|
| [Failure mode] | [Who or what is harmed] | [Evidence] | [How detected / recovered] | [Level / role] |

## Testing levels and types

| Level / type | Requirement or risk | Owner / contributor | Tool or evidence | Exit condition |
|---|---|---|---|---|
| Unit / component | [Rules] | [Role] | [Framework] | [Observable result] |
| API / integration | [Contracts / dependencies] | [Role] | [Tool] | [Result] |
| System / end-to-end | [Critical journey] | [Role] | [Tool] | [Result] |
| Exploratory / UAT | [Business workflow] | [Role] | [Session / sign-off] | [Result] |
| Security / performance / resilience | [Non-functional risk] | [Role] | [Tool] | [Threshold / owner] |

## Automation strategy

- **Fast local checks:** [Commands and expected scope]
- **CI checks:** [Repeatable gates and published evidence]
- **Manual / exploratory checks:** [Charter, device, accessibility or domain review]
- **Regression selection:** [Risk-based rationale and review cadence]
- **Mutation / fault injection:** [Where useful; interpretation of survivors]
- **Test maintenance:** [Ownership, flake policy and review of generated updates]

## Test data and environments

- **Data classification:** [Synthetic, masked or approved]
- **Fixture generation / reset:** [Method and ownership]
- **Secrets policy:** [Never embed credentials in prompts, logs or artifacts]
- **Environment parity and dependencies:** [Known differences and controls]
- **External service boundaries:** [Mock, contract test, sandbox or approval]

## AI agent boundaries

| Agent task | Permitted inputs / tools | Expected output | Human reviewer | Prohibited actions |
|---|---|---|---|---|
| [Draft test scenarios] | [Approved requirements] | [Traceable cases] | [Role] | [Production data, release action] |

- Use independent requirement context for testing agents.
- Record model/tool/version when material to reproducibility.
- Review generated tests for assumptions, privacy exposure and brittle assertions.
- Treat model disagreement as a signal to investigate, not a voting mechanism.

## Human responsibilities

- **Business analyst / product:** approve business rules and acceptance.
- **Developer:** self-test changed behavior and provide evidence.
- **Tester / QA:** challenge risk and independently validate.
- **Security / privacy / SRE:** review specialist concerns as applicable.
- **Release owner:** accept residual risk and authorize rollout.

## Entry, exit and escalation

- **Entry criteria:** [Approved scope, stable environment, testable acceptance]
- **Exit criteria:** [Required evidence; unresolved gaps and owner]
- **Block / pause conditions:** [Severity, uncertainty or missing approval]
- **Escalation path:** [Named role and expected response]
- **Release and recovery plan:** [Rollout, rollback, monitoring and stop thresholds]
