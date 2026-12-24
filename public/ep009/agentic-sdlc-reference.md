# The Agentic SDLC — From Business Requirements to Production

**CodeShift EP009 reference · 26 December 2026**

The Agentic Software Development Lifecycle (Agentic SDLC) is a way to reason about software
delivery when people, automation and AI agents work together. It is **not** a waterfall checklist:
discovery, design, implementation, testing and feedback can overlap, repeat or stop when new evidence
changes the plan.

People remain accountable for business intent, risk acceptance, security, quality and release
decisions. AI agents may do bounded work with approved context and permissions; agent output is
evidence to inspect, not authority. Quality and security are continuous practices, and validation
must include evidence not derived only from the implementation.

## A loop, not a line

```text
Business need ↔ requirements ↔ plan & design ↔ build & verify
      ↑                   ↕              ↕             ↓
feedback ← production ← release decision ← independent evidence
```

Work can proceed in parallel: a tester can review acceptance examples while architecture is explored;
security can threat-model a design while developers build a prototype; operations can prepare
monitoring while UAT runs. A risk-based approval gate is a decision point—not a requirement that all
work happen in one fixed order.

## Activities

### 1. Business discovery and requirements analysis

- **Purpose:** Identify the user problem, desired business outcome, stakeholders, constraints and
  decision owner before selecting a solution.
- **Inputs:** Stakeholder evidence, current workflow, domain terms, customer feedback and known
  constraints.
- **Outputs:** Problem statement, actors, outcomes, context map, confirmed rules and a visible list
  of assumptions and open questions.
- **Human responsibilities:** Business analysts and product owners validate intent with stakeholders;
  engineers and testers challenge feasibility, risk and missing flows.
- **Potential AI assistance:** Summarize approved notes, identify contradictory statements, draft
  stakeholder questions and map possible workflows.
- **Tools and practices:** Interviews, process maps, examples, event-storming or domain workshops;
  keep source evidence and approvals traceable.
- **Quality gate:** The problem, affected users, outcome measure and owner are understood well enough
  to decide whether to proceed.
- **Common failure modes:** Treating a requested feature as a validated problem; accepting generated
  summaries as stakeholder evidence; hiding unresolved policy in a prompt.
- **CodeShift:** [EP001 — If AI Can Write the Code, What Should Developers Learn Now?](/episodes/ep001),
  [EP008 — AI Can Write the Code. Can It Understand the Business?](/episodes/ep008).

### 2. AI-ready user stories and acceptance criteria

- **Purpose:** Turn intent into observable behavior that people, developers, testers and agents can
  interpret consistently.
- **Inputs:** Approved outcomes, actors, policies, workflows, constraints, non-functional needs and
  unresolved questions from discovery.
- **Outputs:** Scoped stories, business rules, measurable acceptance examples, alternate and failure
  paths, testability needs, dependencies and requirement-to-test traceability.
- **Human responsibilities:** Business owners approve rules and examples; engineers and testers
  challenge ambiguity, state transitions, security and feasibility.
- **Potential AI assistance:** Draft acceptance examples, find undefined terms, suggest boundaries
  and detect contradictions. Generated rules remain proposals until an owner confirms them.
- **Tools and practices:** Given/When/Then examples, decision tables, boundary analysis, behavior-
  driven development where useful, shift-left testing and the
  [AI-ready user story template](/ep009/templates/ai-ready-user-story.md).
- **Quality gate:** Critical rules have an owner, observable expected results and an agreed way to
  verify them; unresolved policy is explicit.
- **Common failure modes:** Vague “works correctly” criteria; requirements copied from the
  implementation; a model inventing business policy; missing accessibility, privacy or failure
  behavior.
- **CodeShift:** [EP007 — Code Review 2.0: Rethinking Code Review in the AI Era](/episodes/ep007),
  [EP008 — AI Can Write the Code. Can It Understand the Business?](/episodes/ep008).

### 3. Planning, estimation and risk management

- **Purpose:** Sequence work around value, uncertainty, dependencies and risk; make delivery
  constraints and decision points visible.
- **Inputs:** Prioritized scope, acceptance criteria, architecture options, team capacity,
  dependencies, operational constraints and risk evidence.
- **Outputs:** A revisable plan, owners, estimates with assumptions, dependency map, milestones,
  risk register and escalation path.
- **Human responsibilities:** Product and project leaders prioritize scope; teams estimate and
  expose uncertainty; accountable leaders decide risk tolerance and trade-offs.
- **Potential AI assistance:** Summarize work, draft dependency questions, compare scenarios and
  identify plan assumptions from approved sources.
- **Tools and practices:** Small batches, explicit dependencies, risk matrices, delivery flow
  measures and regular replanning as evidence changes.
- **Quality gate:** High-impact dependencies and risks have owners, mitigation options and a
  decision date; the plan is understood as a forecast, not a promise.
- **Common failure modes:** Treating generated-code speed as end-to-end delivery speed; hiding
  approval or environment queues; using estimates without assumptions; tracking output volume
  instead of outcomes.
- **CodeShift:** [EP002 — The New Developer Playbook: What to Learn in the AI Era](/episodes/ep002),
  [EP006 — Inside the Design Review: How Would You Build Live Order Tracking?](/episodes/ep006),
  [EP009 — Software Testing 2.0](/episodes/ep009).

### 4. Architecture and system design

- **Purpose:** Choose a design that satisfies functional and non-functional needs under real
  constraints while preserving options to evolve.
- **Inputs:** Requirements, load and latency expectations, data sensitivity, resilience goals,
  team skills, cost constraints, dependencies and failure scenarios.
- **Outputs:** A reviewed architecture, contracts, data and state model, threat boundaries,
  operational model, key trade-offs and test seams.
- **Human responsibilities:** Architects and engineers own design choices; security, quality and
  operations specialists challenge relevant assumptions.
- **Potential AI assistance:** Compare documented alternatives, summarize trade-offs, draft
  diagrams and propose failure scenarios; validate generated designs against source requirements.
- **Tools and practices:** Architecture decision records, sequence and context diagrams,
  contract-first design, observability planning and testability review.
- **Quality gate:** The design addresses named risks, can be verified at appropriate boundaries and
  has a documented reason to change if assumptions fail.
- **Common failure modes:** Choosing fashionable infrastructure before requirements; omitting
  consistency, retry and recovery behavior; designing a diagram no one can test or operate.
- **CodeShift:** [EP004 — Inside Software Architecture: How Real Systems Work](/episodes/ep004),
  [EP006 — Inside the Design Review: How Would You Build Live Order Tracking?](/episodes/ep006).

### 5. Test strategy and test planning

- **Purpose:** Decide what evidence is needed, at which levels, by whom, with which safe data and
  environments, in proportion to risk.
- **Inputs:** Requirements, architecture, threat model, risk classification, delivery constraints,
  data rules, existing suites and operating expectations.
- **Outputs:** Test scope, levels and types, automation and exploratory plan, trace links, test data
  and environment plan, AI boundaries, entry and exit evidence, and escalation rules.
- **Human responsibilities:** Developers, testers, analysts, security, product and operations
  agree the evidence required; a human owner approves scope and risk.
- **Potential AI assistance:** Suggest test partitions, edge cases, trace matrices, test data
  structures and risk-ranked scenarios from approved context.
- **Tools and practices:** Unit, component, integration, API, system, end-to-end and UAT checks;
  risk-based prioritization; exploratory charters; synthetic fixtures; the
  [AI-assisted test strategy](/ep009/templates/ai-assisted-test-strategy.md).
- **Quality gate:** Each high-risk requirement has an appropriate, reproducible verification
  approach and a named reviewer.
- **Common failure modes:** Equating test count or coverage with confidence; omitting environments,
  privacy and flaky-test policy; planning only happy-path automation.
- **CodeShift:** [EP009 — Software Testing 2.0](/episodes/ep009).

### 6. Secure agentic development

- **Purpose:** Implement bounded changes while protecting code, credentials, customer data,
  repositories, services and production systems.
- **Inputs:** Approved story, architecture constraints, secure coding rules, task boundaries,
  repository guidance, least-privilege credentials and permitted tools.
- **Outputs:** Reviewed implementation, focused change set, tests, dependency changes, evidence and
  a record of limitations.
- **Human responsibilities:** Engineers define and review the task; security owners define controls;
  administrators grant only necessary access and approve consequential actions.
- **Potential AI assistance:** Draft code, explain unfamiliar paths and run approved local checks
  inside an explicit scope.
- **Tools and practices:** Sandboxes, branch isolation, least privilege, secret scanning, dependency
  review, protected environments, clear agent instructions and human approval for risky actions.
- **Quality gate:** The change and agent permissions meet policy; secrets and sensitive inputs are
  protected; a human reviews the resulting evidence.
- **Common failure modes:** Broad write or production permissions; leaking secrets into prompts or
  logs; relying on prompt wording instead of platform enforcement; accepting generated code without
  checking behavior.
- **CodeShift:** [EP003 — From Prompt to Pull Request: Working with AI Coding Agents](/episodes/ep003),
  [EP005 — The Code Works. Is It Secure?](/episodes/ep005).

### 7. Developer testing and self-validation

- **Purpose:** Catch implementation defects quickly and establish evidence that the change follows
  the approved acceptance criteria.
- **Inputs:** Source requirements, design constraints, code, local fixtures and the test strategy.
- **Outputs:** Unit and relevant integration results, reviewed assertions, self-validation record,
  known limitations and reproducible handoff information.
- **Human responsibilities:** The developer owns validation of their change, including code and
  tests generated by AI; reviewers can ask for stronger evidence.
- **Potential AI assistance:** Draft tests, fixtures and commands; explain failures and suggest
  missing cases. Review the generated assertions against independent criteria.
- **Tools and practices:** Fast unit tests, component tests, static analysis, local checks and the
  [developer self-validation checklist](/ep009/templates/developer-self-validation-checklist.md).
- **Quality gate:** Required checks have actually run; behavior and important invariants have
  assertions; known gaps are disclosed.
- **Common failure modes:** Testing only what the implementation makes easy; assertions that repeat
  the same mistaken assumption; reporting a check as passed when it was not run.
- **CodeShift:** [EP001 — If AI Can Write the Code, What Should Developers Learn Now?](/episodes/ep001),
  [EP003 — From Prompt to Pull Request](/episodes/ep003), [EP009 — Software Testing 2.0](/episodes/ep009).

### 8. Independent AI-assisted code review

- **Purpose:** Find defects and policy violations with a reviewer perspective distinct from the
  authoring process.
- **Inputs:** Pull request, original requirements, architecture, risk profile, test evidence and
  repository conventions.
- **Outputs:** Prioritized findings with source lines, impact, reproducible evidence and explicit
  unreviewed areas.
- **Human responsibilities:** Reviewers assess evidence, challenge false positives and decide
  whether specialist review is needed; authors address findings and humans own approval.
- **Potential AI assistance:** Inspect diffs, map changes to acceptance criteria, propose findings
  and point out risky omissions using bounded read-only access.
- **Tools and practices:** Separate author and reviewer context where practical, risk-based review,
  independent checks and human confirmation of material findings.
- **Quality gate:** Required reviewers and controls complete; significant findings are resolved or
  explicitly accepted by an authorized human.
- **Common failure modes:** Reviewer sees the same incomplete context; multiple agents repeat the
  same assumption; a clean report is treated as proof that nothing is wrong.
- **CodeShift:** [EP007 — Code Review 2.0: Rethinking Code Review in the AI Era](/episodes/ep007),
  [EP005 — Secure Coding in the AI Era](/episodes/ep005).

### 9. Automated testing and quality gates

- **Purpose:** Repeat required checks consistently and provide timely, inspectable evidence for each
  change or release candidate.
- **Inputs:** Versioned code, test suites, safe fixtures, build configuration, security and quality
  policies, expected thresholds and environment setup.
- **Outputs:** Build and test results, quality reports, artifacts, traceability and auditable gate
  status.
- **Human responsibilities:** Teams maintain meaningful tests and thresholds; owners review
  exceptions, flaky checks and policy changes.
- **Potential AI assistance:** Propose test updates, explain a failure or select a risk-relevant
  regression subset; humans verify test selection and gate configuration.
- **Tools and practices:** CI, unit/integration automation, static analysis, mutation testing where
  useful, API and browser automation, quality reports and protected deployment approvals.
- **Quality gate:** Required commands and reports are linked to the exact revision; ignored or
  unstable checks are visible and owned.
- **Common failure modes:** Green status that misses requirements, coverage-only gates, disabled
  checks, untrusted test fixtures and excessive flaky-test retries.
- **CodeShift:** [EP007 — Code Review 2.0](/episodes/ep007), [EP009 — Software Testing 2.0](/episodes/ep009).

### 10. Independent software testing

- **Purpose:** Challenge assumptions and risks beyond the author's local tests; verify behavior in
  relevant components, integrations and environments.
- **Inputs:** Approved requirements, architecture, risk plan, independent scenarios, test data and
  a stable candidate build.
- **Outputs:** Reproducible defect reports, observed results, requirement coverage, residual gaps
  and a risk-informed test summary.
- **Human responsibilities:** Testers choose and adapt techniques; developers reproduce and fix;
  business and technical owners decide unresolved risks.
- **Potential AI assistance:** Explore scenario combinations, draft test data, automate stable
  browser journeys, cluster failures and propose requirement-to-test links.
- **Tools and practices:** API and contract testing, exploratory testing, regression, performance,
  security, reliability, usability and accessibility checks as risk requires.
- **Quality gate:** High-risk behavior was independently examined; findings have impact, evidence,
  ownership and disposition.
- **Common failure modes:** Independent team receives only implementation-derived tests; a different
  model is assumed independent; lower-priority findings obscure a critical defect.
- **CodeShift:** [EP005 — The Code Works. Is It Secure?](/episodes/ep005),
  [EP007 — Code Review 2.0](/episodes/ep007), [EP009 — Software Testing 2.0](/episodes/ep009).

### 11. Business validation and User Acceptance Testing

- **Purpose:** Confirm the solution supports approved real-world workflows and business outcomes,
  not merely that it matches a technical interpretation.
- **Inputs:** Agreed acceptance criteria, representative roles, business scenarios, a safe
  environment and test data, and known limitations.
- **Outputs:** Business feedback, acceptance evidence, explicit exceptions, usability observations
  and accountable sign-off or rejection.
- **Human responsibilities:** Business representatives own acceptance; analysts facilitate; testers
  support reproducibility; developers resolve defects.
- **Potential AI assistance:** Prepare scenario scripts, summarize feedback and group observations
  while preserving source and human interpretation.
- **Tools and practices:** Facilitated scenario walkthroughs, exploratory sessions, acceptance
  examples, accessibility checks and documented sign-off.
- **Quality gate:** Authorized business owners accept the outcome or record remaining issues and
  the limits of their decision.
- **Common failure modes:** Treating incomplete UAT as a formality; using synthetic test success as
  business acceptance; asking AI to approve user impact.
- **CodeShift:** [EP008 — Business Analysis 2.0](/episodes/ep008),
  [EP009 — Software Testing 2.0](/episodes/ep009).

### 12. Release readiness and go-live decision

- **Purpose:** Decide whether the exact release scope can be exposed to users with acceptable,
  understood and recoverable residual risk.
- **Inputs:** Business acceptance, test and security evidence, known defects, operational readiness,
  compliance obligations, rollout controls and rollback evidence.
- **Outputs:** Human decision, rationale, accepted risks and conditions, release plan, monitoring
  thresholds and rollback criteria.
- **Human responsibilities:** A named, authorized release owner considers impact, severity,
  compliance, risk tolerance, containment and recovery; stakeholders advise within their remit.
- **Potential AI assistance:** Summarize evidence and identify missing or conflicting inputs. An
  agent cannot accept risk or authorize production.
- **Tools and practices:** Readiness checklist, decision record, staged rollout, feature flags,
  explicit stop conditions, stakeholder approvals and incident communication.
- **Quality gate:** Required evidence is reviewed; missing UAT, performance or other validation is
  explicit; unresolved defects have owners and business disposition; recovery is credible.
- **Common failure modes:** Equating 100% coverage or green gates with readiness; hiding a known
  defect; releasing without rollback, monitoring or decision ownership.
- **CodeShift:** [EP007 — Code Review 2.0](/episodes/ep007),
  [EP009 — Software Testing 2.0](/episodes/ep009).

### 13. Deployment and production monitoring

- **Purpose:** Deliver the approved change safely, detect unexpected behavior quickly and limit
  impact when production evidence differs from expectations.
- **Inputs:** Authorized release decision, artifact provenance, deployment and migration plan,
  monitoring and alert definitions, rollback procedure and on-call ownership.
- **Outputs:** Versioned deployment record, health signals, incident or rollback evidence and
  updated operational status.
- **Human responsibilities:** SRE / operations own deployment controls and response; service owners
  interpret signals; release owners invoke stop or rollback decisions.
- **Potential AI assistance:** Summarize telemetry, correlate events or draft an incident timeline
  within approved data boundaries; humans verify before acting.
- **Tools and practices:** Progressive rollout, feature flags, health checks, logs/metrics/traces,
  alerting, deployment verification and rehearsed rollback.
- **Quality gate:** The rollout stays within the approved scope; health signals are within agreed
  bounds; an accountable operator can pause, revert or mitigate.
- **Common failure modes:** No owner for alerts; monitoring that measures infrastructure but not
  business outcomes; irreversible migrations without a recovery plan.
- **CodeShift:** [EP004 — Software Architecture](/episodes/ep004),
  [EP005 — Secure Coding](/episodes/ep005), [EP006 — System Design](/episodes/ep006),
  [EP009 — Software Testing 2.0](/episodes/ep009).

### 14. Continuous feedback and improvement

- **Purpose:** Compare production behavior with intent, learn from defects and feedback, and improve
  requirements, architecture, tests and delivery practices.
- **Inputs:** User and business outcomes, support reports, incidents, observability, release
  metrics, defects and retrospective findings.
- **Outputs:** Prioritized follow-up work, updated requirements and tests, improved controls,
  learning and revised risk assumptions.
- **Human responsibilities:** Product, engineering and operations interpret context, protect user
  privacy, prioritize changes and verify that corrective actions work.
- **Potential AI assistance:** Cluster approved feedback, summarize incident timelines and surface
  recurring patterns with traceable sources.
- **Tools and practices:** Incident reviews, feedback loops, DORA delivery measures, service
  objectives, retrospectives, evaluation datasets and continuous test maintenance.
- **Quality gate:** Findings have owners and dates; changes to policy, tests or controls are
  reviewed; teams verify follow-up rather than merely writing action items.
- **Common failure modes:** Optimizing a single metric, blaming individuals, retaining sensitive
  production data in prompts, or repeating postmortem actions without checking effect.
- **CodeShift:** [EP001 — Developer Skills](/episodes/ep001), [EP002 — The Developer Playbook](/episodes/ep002),
  [EP007 — Code Review 2.0](/episodes/ep007), [EP009 — Software Testing 2.0](/episodes/ep009).

## Testing types and where they fit

Manual and automated describe how a check is performed; they are not opposing test levels.
Automation is useful for repeatable evidence, while exploratory work and human acceptance can reveal
unexpected behavior and usability problems. A mature strategy uses both where they fit.

| Test level / type | When it is useful | Typical contributors | SDLC fit |
|---|---|---|---|
| Unit | Fast checks for a business rule or small function | Developer; AI may draft, a human reviews | During design and implementation; every change |
| Component | Verify a module with controlled dependencies | Developer and tester | During implementation and CI |
| Integration / contract | Validate interaction, schema, persistence or service contracts | Developer, tester and service owners | As boundaries are defined and changed |
| API | Exercise request/response behavior, authorization and side effects | Developer, tester and security reviewer | During implementation, CI and independent testing |
| System | Check the integrated product in a representative environment | Testers, developers and operations | Candidate builds and release validation |
| End-to-end | Verify a small number of critical user journeys across boundaries | Testers, developers and business representatives | Pre-release and selected production smoke checks |
| Smoke | Quickly establish that essential functions respond after build or deployment | Developer, tester or operator | After a build, deployment or environment change |
| Sanity | Focused, lightweight check after a narrow change or fix | Developer or tester | After a targeted change; scope varies by team |
| Regression | Detect unintended behavior changes in previously supported flows | Developers and testers | Continuously; risk-select before release |
| Exploratory | Learn about behavior and probe unfamiliar or high-risk interactions | Tester, developer, BA or domain expert | Throughout discovery, implementation and validation |
| UAT / acceptance | Decide whether the business outcome meets agreed needs | Authorized business users; BA/tester facilitate | Before business acceptance and go-live |
| Performance / load | Compare response, throughput and resource behavior against workload needs | Performance specialist, developer and SRE | Design, pre-release and capacity planning |
| Security | Challenge trust boundaries, access, data and threat assumptions | Developers, security specialists and testers | From requirements and design through release and monitoring |
| Reliability / resilience | Assess failure handling, recovery and degraded operation | SRE, developers and testers | Architecture, integration, release rehearsal and operations |
| Usability / accessibility | Verify people can understand and operate the product, including assistive technology | Users, accessibility specialists, designers and testers | Discovery, prototypes and ongoing product validation |

The same test type can be owned by different people depending on team structure, domain, regulation
and risk. For example, developers often write unit tests, but an independent tester can add a
different boundary case; a business user owns acceptance, while a tester can help make it
reproducible.

**Quality assurance (QA)** commonly describes planned activities that shape and improve processes
so teams can prevent or reduce defects. **Quality control (QC)** commonly describes evaluating
work products to find departures from requirements. Organizations use the terms differently; neither
means a separate group owns all quality. Testing is one source of QC evidence, and quality practices
begin before a test run.

The test pyramid is a planning heuristic: keep fast, focused checks near units and components, and
use fewer broad end-to-end checks where they provide distinct value. It is not a universal ratio or
a reason to omit exploratory, security, performance, accessibility or UAT evidence. Risk and system
boundaries determine the portfolio; [Martin Fowler's practical test pyramid article](https://martinfowler.com/articles/practical-test-pyramid.html)
is one explanation of the model.

**Defect severity** describes impact if the defect occurs; **priority** describes urgency or order
for work. They inform one another but are not interchangeable: business exposure, workaround,
frequency, compliance and release timing can affect priority.

## Cross-cutting practices

- **Security and privacy:** Shape requirements, design, access, data, testing, deployment and
  incident response. Apply threat modeling and least privilege continuously; do not rely on an
  agent instruction as an enforcement boundary.
- **Quality:** Make acceptance, testability, accessibility, reliability and observability part of
  the work, not a final department handoff.
- **Risk-based approval:** Match evidence and human review to impact, exposure, compliance,
  reversibility and confidence in the controls. Document what is missing.
- **AI governance:** Bound tool permissions, context and data; keep a human owner; inspect generated
  code, tests and conclusions; record material model and workflow assumptions.
- **Parallel collaboration:** Let disciplines work concurrently where interfaces are clear. A
  parallel activity does not make its output automatically independent or approved.

## Illustrative money-transfer walkthrough

Use synthetic values only. Before implementation, an approved business owner defines balance,
transaction limit, duplicate request, pending / failed states, timeout, concurrency, audit and
reconciliation rules. A developer may implement and test one bounded behavior while a tester
designs requirement-led counterexamples and operations reviews recovery. The release owner sees
both test evidence and remaining uncertainty.

This example is for learning—not payment, banking or accounting advice, and not a payment service.
Real financial software requires domain, security, regulatory and operational review.

## CodeShift learning journey

| Episode | Verified title | How it connects |
|---|---|---|
| [EP001](/episodes/ep001) | If AI Can Write the Code, What Should Developers Learn Now? | Engineering judgment and ownership |
| [EP002](/episodes/ep002) | The New Developer Playbook: What to Learn in the AI Era | Skills and learning roadmaps |
| [EP003](/episodes/ep003) | From Prompt to Pull Request: Working with AI Coding Agents | Bounded agentic implementation |
| [EP004](/episodes/ep004) | Inside Software Architecture: How Real Systems Work | Architecture and operational boundaries |
| [EP005](/episodes/ep005) | The Code Works. Is It Secure? Secure Coding in the AI Era | Security and threat-aware review |
| [EP006](/episodes/ep006) | Inside the Design Review: How Would You Build Live Order Tracking? | Practical system decisions and trade-offs |
| [EP007](/episodes/ep007) | Code Review 2.0: Rethinking Code Review in the AI Era | Review evidence and risk-based inspection |
| [EP008](/episodes/ep008) | AI Can Write the Code. Can It Understand the Business? | Business analysis and AI-ready requirements |
| [EP009](/episodes/ep009) | The Code Is Done. Are We Ready to Go Live? | Independent testing, delivery and release readiness |

## Related practical files

- [AI-ready story and acceptance criteria](/ep009/templates/ai-ready-user-story.md)
- [Developer self-validation checklist](/ep009/templates/developer-self-validation-checklist.md)
- [Independent testing agent prompt](/ep009/templates/independent-testing-agent-prompt.md)
- [AI-assisted test strategy](/ep009/templates/ai-assisted-test-strategy.md)
- [Production readiness checklist](/ep009/templates/production-readiness-checklist.md)
- [Agentic SDLC responsibility matrix](/ep009/templates/agentic-sdlc-responsibility-matrix.md)
- [Go-live decision record](/ep009/templates/go-live-decision-record.md)
- [Agentic SDLC prompt library](/ep009/agentic-sdlc-prompts.md)
- [Testing and delivery toolbox](/ep009/testing-toolbox.md)
- [Synthetic money-transfer demo](/ep009/demo/README.md)
