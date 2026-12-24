# Agentic SDLC Prompt Library

These vendor-neutral prompts are starting points for GitHub Copilot, Claude Code, ChatGPT, Gemini
and other assistants. Replace every placeholder with approved, non-sensitive context. Do not include
credentials, personal data, customer records or production tokens. Use read-only, bounded access
unless a human explicitly authorizes a safe action.

## Shared rules for every prompt

**Required context:** Identify the task owner, source and revision of the requirements, system
boundary, approved data classification, risk and allowed tools. If the source is absent, ask for it.

**Expected output:** Separate source facts, assumptions, hypotheses and unknowns. Cite supplied
evidence; do not fabricate policies, URLs, results, benchmarks or test outcomes.

**Validation criteria:** Check output against the cited source, expected format, risk scope and
reproducibility. Report missing context and unverified claims explicitly.

**Human review:** A qualified person reviews material conclusions. Only accountable people approve
business rules, security exceptions, residual risk, release or production actions.

**Limitations:** Prompts do not guarantee independence, completeness, correctness or safety.
Different models can share the same blind spots. Tool and model features change; confirm current
capabilities and data handling before use.

---

## 1. Business requirements analysis

**Objective:** Clarify the business problem, actors, outcomes, policy sources and unresolved decisions.

**Context and placeholders:** `[stakeholder notes]`, `[current workflow]`, `[known policies]`,
`[domain terms]`, `[decision owners]`, `[data classification]`.

**Prompt:**
> Analyze the supplied evidence without inventing policy. Return: (1) source-backed facts with
> citations to the supplied notes, (2) actors and workflow, (3) business outcomes and how they might
> be observed, (4) rules and constraints, (5) contradictions and assumptions, (6) open questions with
> the human owner who must answer, and (7) risks if each question remains unresolved. Do not propose
> implementation until intent and ownership are clear.

**Expected output:** Fact / source matrix, actors, outcomes, questions, risks and next decision.

**Validate / human review:** Confirm every stated rule with the source or business owner; the analyst
and product owner resolve ambiguity.

**Limitations:** Meeting notes can be incomplete or biased; summaries do not establish stakeholder
agreement.

## 2. AI-ready user story generation

**Objective:** Draft a testable, bounded story from confirmed business evidence.

**Context and placeholders:** `[approved problem statement]`, `[actors]`, `[business rules]`,
`[constraints]`, `[dependencies]`, `[excluded scope]`.

**Prompt:**
> Draft a user story only from the confirmed context. Separate confirmed facts from assumptions.
> Include functional behavior, non-functional constraints, alternative and failure flows,
> permissions, dependencies, exclusions, testability and explicit open questions. Propose
> Given/When/Then examples with observable results. Mark every inferred item `PROPOSAL — HUMAN
> APPROVAL REQUIRED`; do not fill gaps with conventional behavior.

**Expected output:** Story, examples, rules, constraints, dependencies, exclusions, open decisions.

**Validate / human review:** The business owner approves intent and policy; a tester checks that
examples are observable and cover relevant states.

**Limitations:** A coherent story can still solve the wrong problem or omit unshared domain knowledge.

## 3. Acceptance criteria validation

**Objective:** Assess whether criteria are unambiguous, observable, feasible and testable.

**Context and placeholders:** `[story]`, `[approved rules]`, `[criteria]`, `[non-functional needs]`,
`[owners]`.

**Prompt:**
> Review each acceptance criterion against the supplied story and rules. For each, report a
> criterion ID, cited rule, actor/state, trigger, observable result, missing precondition, ambiguity,
> boundary cases and testability concern. Identify duplicate, contradictory and implementation-
> specific criteria. Suggest a rewrite only as a proposal and list the policy decisions that require
> a human owner.

**Expected output:** Criterion-by-criterion matrix, gaps, contradictions and proposed rewrites.

**Validate / human review:** Business analyst approves meaning; developer and tester confirm the
behavior is implementable and independently verifiable.

**Limitations:** The model cannot decide which stakeholder interpretation is authoritative.

## 4. Requirements ambiguity detection

**Objective:** Find undefined, conflicting or unowned terms before work begins.

**Context and placeholders:** `[requirements]`, `[glossary]`, `[process]`, `[known decisions]`.

**Prompt:**
> Find ambiguous terms, quantifiers, states, actors, time windows, permissions, failure semantics
> and hidden assumptions. Quote the exact source phrase and propose at least two plausible
> interpretations when appropriate. Explain how they change implementation or tests. Do not select
> an interpretation; phrase a concise question for the named business owner.

**Expected output:** Source phrase, interpretations, impact, owner and decision question.

**Validate / human review:** Verify quoted text and route decisions to the actual policy owner.

**Limitations:** Absence of a detected ambiguity is not evidence that a requirement is complete.

## 5. Architecture review

**Objective:** Challenge a proposed design against requirements, constraints and failure modes.

**Context and placeholders:** `[approved requirements]`, `[architecture diagram or ADR]`,
`[workload assumptions]`, `[security and availability goals]`, `[team constraints]`.

**Prompt:**
> Review the design only against supplied evidence. Map each important requirement to a design
> element and verification seam. Identify assumptions, data consistency and ownership boundaries,
> failure and recovery behavior, security/privacy concerns, operational costs and alternatives.
> Rank findings by impact and provide the exact design evidence. Do not recommend a technology
> without explaining the requirement and trade-off it serves.

**Expected output:** Trace matrix, risk-ranked findings, alternatives, questions and test seams.

**Validate / human review:** Architect and relevant security/operations owners assess findings and
approve any design decision.

**Limitations:** A text review cannot prove runtime performance or architecture suitability.

## 6. Test strategy generation

**Objective:** Propose risk-aligned test evidence and ownership.

**Context and placeholders:** `[requirements and risks]`, `[architecture]`, `[release scope]`,
`[data rules]`, `[environments]`, `[team/tools]`.

**Prompt:**
> Draft a test strategy that links each high-risk requirement to test levels, types, data,
> environment, owner, evidence and exit condition. Include manual/exploratory and automated checks,
> privacy, accessibility, security, performance and resilience where relevant. Distinguish
> developer self-tests, independent validation, UAT and production monitoring. Mark assumptions and
> unverified tool capabilities. Do not use coverage as a correctness target.

**Expected output:** Risk matrix, scope, test portfolio, data/environment plan, ownership, entry and
exit criteria, escalation.

**Validate / human review:** QA lead and business/security/operations owners approve relevant scope.

**Limitations:** A strategy cannot replace executing tests or domain-specific compliance advice.

## 7. Unit test generation

**Objective:** Draft focused tests for specified behavior without deriving expected results from code.

**Context and placeholders:** `[source requirement]`, `[public contract]`, `[existing conventions]`,
`[target code]`, `[safe fixtures]`.

**Prompt:**
> First restate the requirement and expected result without referencing implementation branches.
> Then propose unit tests for normal, boundary, invalid and failure behavior that is in scope.
> Prefer observable outcomes and invariants over private implementation details. Include test names,
> setup, action, assertions and any requirement not covered. Do not change production code or invent
> a rule to make a test pass.

**Expected output:** Requirement trace, test cases, code draft in the repository's existing test
style, and uncovered cases.

**Validate / human review:** Developer checks each expected value against the source and runs the
tests; reviewer inspects assertions and mutation sensitivity where justified.

**Limitations:** Generated tests can encode the same misunderstanding as generated implementation.

## 8. Independent test scenario discovery

**Objective:** Derive tests from business requirements before inspecting implementation-specific tests.

**Context and placeholders:** `[approved requirements]`, `[acceptance criteria]`, `[risk profile]`,
`[system boundary]`, `[test data policy]`.

**Prompt:**
> Act as a read-only independent test analyst. Derive scenarios from requirements first. Cover
> alternative, boundary, invalid, permissions, retries, duplicates, concurrency, timeout, partial
> failure, consistency, audit and recovery where supported by the stated rules. For each scenario
> provide a source, preconditions, steps, expected result and evidence. Then compare with existing
> tests and identify what they do not prove. Mark unknown rules as questions, not expected outcomes.

**Expected output:** Risk-ranked scenarios, trace links, test gaps and open policy questions.

**Validate / human review:** Tester reviews the scenarios; business owner answers rule questions.
Only a human confirms defects and release impact.

**Limitations:** Agent separation and a new model do not guarantee independence from shared context.

## 9. API and integration testing

**Objective:** Challenge API contracts, authorization and interactions among dependencies.

**Context and placeholders:** `[API specification]`, `[approved rules]`, `[contracts]`,
`[synthetic fixtures]`, `[failure behavior]`, `[safe environment]`.

**Prompt:**
> Propose contract and integration tests from the supplied specification. Include valid and invalid
> requests, authorization boundaries, idempotency and retries, timeout/partial failure, schema
> compatibility and observable side effects where applicable. State which checks require a real
> dependency and which can use a controlled test double. Never call production or use real customer
> data. Do not infer status codes or business policy absent from the contract.

**Expected output:** Test matrix with request, setup, response, side effects, source and environment.

**Validate / human review:** API owner verifies contract; security reviewer checks access tests;
team confirms mocks do not erase the behavior under test.

**Limitations:** A mocked integration does not demonstrate that deployed dependencies interoperate.

## 10. End-to-end testing

**Objective:** Select a small set of critical user journeys and reliable observable assertions.

**Context and placeholders:** `[user journeys]`, `[acceptance rules]`, `[test environment]`,
`[synthetic accounts]`, `[browser/device needs]`.

**Prompt:**
> Propose end-to-end scenarios only for business-critical flows or cross-boundary behavior. Specify
> accessible user actions, observable outcomes, stable data setup and cleanup, required
> environment, and a recovery path on failure. Avoid asserting private UI implementation details.
> Identify which rules are better tested at a lower level. Do not weaken assertions or skip a test
> to achieve a green result.

**Expected output:** Prioritized journey, setup, actions, expected evidence, cleanup and flake risks.

**Validate / human review:** Tester confirms user outcomes and accessibility; engineer reviews
setup, deterministic fixtures and test isolation.

**Limitations:** A small E2E suite does not cover every state, device, integration or production condition.

## 11. Security testing

**Objective:** Identify security scenarios grounded in a threat model and approved security rules.

**Context and placeholders:** `[data classification]`, `[trust boundaries]`, `[roles]`,
`[threat model]`, `[safe environment]`, `[security policy]`.

**Prompt:**
> Review only within the stated authorization and test environment. Map assets, actors, trust
> boundaries and threats to safe, non-destructive tests. Consider authentication, object-level
> authorization, injection, secrets, logging, dependencies, data exposure and agent permissions when
> applicable. Provide evidence and remediation hypotheses; do not exploit production, exfiltrate
> data, use real credentials or claim a vulnerability without reproducible support.

**Expected output:** Threat-to-test map, safe reproduction steps, severity rationale, evidence and
limitations.

**Validate / human review:** Authorized security reviewer verifies findings and approves any test
that could affect a shared environment.

**Limitations:** This prompt is not a penetration-test authorization or a substitute for specialist review.

## 12. Mutation testing analysis

**Objective:** Interpret mutation results as evidence about specific assertions, not a quality score.

**Context and placeholders:** `[mutant report]`, `[source and requirement]`, `[test suite]`,
`[tool/version]`.

**Prompt:**
> For each surviving mutant in scope, explain the behavior it changes, the requirement it may
> violate and the test that should distinguish it. Classify equivalent, unreachable, invalid or
> meaningful mutants with evidence and uncertainty. Suggest the smallest requirement-backed test
> that would detect a meaningful behavior change. Do not optimize a percentage by adding assertions
> unrelated to business behavior.

**Expected output:** Mutant, changed behavior, relevant rule, classification, evidence and candidate test.

**Validate / human review:** Developer/tester verifies semantic relevance and runs the proposed test.

**Limitations:** Mutations model only selected fault classes; survival or kill is not a complete
measure of correctness.

## 13. Regression test selection

**Objective:** Propose a risk-aware regression set for a change.

**Context and placeholders:** `[diff/revision]`, `[requirements]`, `[dependency graph]`,
`[test inventory and history]`, `[time constraints]`.

**Prompt:**
> Map changed behavior and dependencies to regression tests using the supplied evidence. Separate
> required tests from optional candidates, and identify missing or stale history. Include critical
> user journeys and security, data and recovery risks. Provide rationale and the risk accepted if a
> test is omitted. Do not claim unrun tests passed or rely only on files changed.

**Expected output:** Test list, trace map, selection reasons, omitted risks and unknown dependencies.

**Validate / human review:** Test owner approves the selected set and any release-impacting omission.

**Limitations:** Incomplete dependency or test-history data makes selection uncertain; run broader
tests where needed.

## 14. Defect investigation

**Objective:** Organize evidence around a reproducible failure and possible causes.

**Context and placeholders:** `[expected vs observed]`, `[steps]`, `[logs with sensitive data removed]`,
`[revision/environment]`, `[recent changes]`.

**Prompt:**
> Separate observation from hypothesis. Reproduce only in an approved safe environment. List the
> smallest repeatable steps, expected and observed results, environment and revision, relevant
> sanitized evidence, candidate causes and a test that would distinguish them. Do not edit code,
> delete data, expose secrets or present correlation as root cause.

**Expected output:** Reproduction, evidence, hypotheses ranked by support, discriminating checks,
owner and limitations.

**Validate / human review:** Engineer reproduces the failure; service or business owner assesses impact.

**Limitations:** Logs may omit the cause or contain misleading correlations; protect privacy.

## 15. Test coverage gap analysis

**Objective:** Identify requirement and risk areas lacking meaningful test evidence.

**Context and placeholders:** `[requirements]`, `[test-to-requirement links]`, `[coverage reports]`,
`[risk register]`.

**Prompt:**
> Compare the supplied test inventory with requirements and risks. Distinguish code coverage,
> requirement coverage, branch coverage and oracle/assertion strength. Find requirements with no
> test, tests without a clear rule, assertions that cannot detect a wrong outcome, and untested
> failure or permission paths. Do not infer correctness from a percentage.

**Expected output:** Trace matrix, prioritized gaps, evidence source and suggested next test.

**Validate / human review:** Tester checks source links and assertion behavior; business owner confirms
the requirements represented.

**Limitations:** Trace metadata can be stale; metrics cannot reveal every missing business expectation.

## 16. Release readiness assessment

**Objective:** Summarize evidence, gaps and options for a human release decision.

**Context and placeholders:** `[release scope]`, `[gate results]`, `[UAT]`, `[defects]`,
`[compliance needs]`, `[rollback/monitoring]`.

**Prompt:**
> Create a neutral readiness summary for the exact scope and revision. List passed, failed,
> incomplete and unverified evidence separately. For each known defect give source, impact,
> likelihood, mitigation, owner and reversibility. Identify missing business approvals, operational
> readiness and rollback evidence. Offer options with consequences; do not recommend approval unless
> asked, and never authorize deployment.

**Expected output:** Evidence matrix, residual risks, missing decisions, rollout/rollback options and
human decision owner.

**Validate / human review:** Release owner verifies every linked result and accepts or rejects risk.

**Limitations:** A summary cannot assess undocumented obligations or replace accountable judgment.

## 17. Project risk analysis

**Objective:** Surface delivery risks, dependencies and decision timing without treating a plan as certainty.

**Context and placeholders:** `[scope and outcomes]`, `[milestones]`, `[dependencies]`,
`[capacity assumptions]`, `[risk history]`.

**Prompt:**
> Identify schedule, scope, dependency, technical, data, compliance, review, environment and
> operational risks supported by the supplied plan. For each, state evidence, uncertainty,
> consequence, trigger, mitigation, owner and decision deadline. Separate observed delay from
> forecast. Do not infer productivity from lines of code or assume AI reduces end-to-end lead time.

**Expected output:** Risk register, critical dependencies, assumptions and decision questions.

**Validate / human review:** Project manager and technical owners confirm estimates, owners and
feasible mitigations.

**Limitations:** Forecasts depend on changing scope, capacity and external decisions.

## 18. Go-live decision support

**Objective:** Help a human compare launch choices under explicit risk and evidence.

**Context and placeholders:** `[go-live scenario]`, `[business impact]`, `[known defect]`,
`[incomplete tests]`, `[compliance]`, `[staging/rollback/monitoring]`, `[decision authority]`.

**Prompt:**
> Do not give a binary answer until the missing decision context is explicit. Compare approve,
> delay, limited/staged rollout and request-more-information options. For each, state affected
> users, business impact, evidence present/missing, legal or policy constraints, containment,
> monitoring, rollback and residual risk. List questions for the business, testing, engineering,
> project and operations owners. End with the named human role that must decide; do not approve or
> trigger a deployment.

**Expected output:** Option matrix, missing evidence, mitigations, stop criteria, owner and decision record.

**Validate / human review:** Authorized release owner checks the current evidence, compliance and
recovery path and records the decision.

**Limitations:** The assistant cannot know undisclosed risk tolerance or accept responsibility.
