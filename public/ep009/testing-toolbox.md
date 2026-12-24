# EP009 Testing & Delivery Toolbox

**Editorial check: 24 December 2026.** This is a starting map, not an endorsement or a complete
feature matrix. Product plans, model access, pricing, telemetry, AI features and licensing can
change. Confirm the current vendor terms, supported version, data handling and team policy before
adoption.

“Free” below means the linked learning material or open-source component is publicly available. It
does **not** imply that hosted execution, model inference, a commercial edition or team support is
free. An AI feature listed here is not proof that its output is correct or independent.

## Testing fundamentals: terminology, principles and models

- [ISTQB Certified Tester Foundation Level syllabus](https://www.istqb.com/certifications/ctfl/syllabus/):
  testing principles, activities, levels, types, design techniques and risk-informed practice.
- [ISTQB glossary](https://glossary.istqb.org/en_US/): shared testing terminology; align team usage
  with local policy and context.
- [Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html):
  a practitioner explanation of a layered test portfolio, not a mandatory ratio.
- The test-level table and the distinction between manual and automated checks in this reference
  are practical summaries. Use the agreed product strategy and applicable standards for formal work.

## Categorized tools

| Category | Tool | Primary purpose and supported ecosystem | AI / agent capability (verified scope) | License / access | Use when | Limitations and source |
|---|---|---|---|---|---|---|
| Unit / integration | [xUnit.net](https://xunit.net/) | Unit-test framework for .NET languages and .NET targets | No native AI authoring is claimed; use an assistant to draft, then inspect tests | Open source, Apache-2.0 | Testing .NET behavior with a mature test runner | Tests only what is asserted; integrations still need appropriate boundaries. [Getting started](https://xunit.net/docs/getting-started/v3/getting-started) |
| Unit / integration | [NUnit](https://nunit.org/) | Unit and integration test framework for .NET | No native AI feature is claimed | Open source, MIT | Teams already using NUnit or its ecosystem | Framework choice does not establish test adequacy. [Docs](https://docs.nunit.org/) |
| API / integration | [Postman](https://www.postman.com/) | API collections, requests, scripts, collaboration and CLI workflows | Agent Mode documentation describes natural-language work across requests, tests and API assets; Cloud mode can run longer tasks in an isolated sandbox for eligible plans | Commercial product with plan-dependent features | Designing, exercising and sharing API checks and collections | Agent mode can act on connected project assets; review permissions, generated tests and data flows. [AI features](https://learning.postman.com/docs/getting-started/basics/about-ai) · [Agent Mode](https://learning.postman.com/docs/use/agent-mode/overview) |
| API / test management | [Azure Test Plans](https://learn.microsoft.com/en-us/azure/devops/test/overview?view=azure-devops) | Manual, exploratory and test-case management; can connect automated test results with Azure Pipelines | The cited product overview documents test planning and pipeline integration; it does not establish an AI test-generation capability | Commercial Azure DevOps service; documentation free | Teams needing traceable test suites, execution, feedback and test reporting in Azure DevOps | Entitlements and integrations vary by plan and configuration; do not infer an AI feature from the name. [Overview](https://learn.microsoft.com/en-us/azure/devops/test/overview?view=azure-devops) |
| Test management | [TestRail](https://www.testrail.com/) | Commercial test-case, run and result management; supports integrations and test automation workflows | Vendor docs describe AI test-case generation; a separate beta can generate web UI automation code for documented Java/Python frameworks | Commercial subscription; feature availability depends on instance and plan | Managing test inventory, execution and traceability across teams | AI output can make assumptions; vendor docs limit the cited beta to standalone web UI cases and documented frameworks. Review fields, tenant controls and data handling. [AI test cases](https://support.testrail.com/hc/en-us/articles/37119835854484-Quick-Start-Generate-Test-Cases-with-AI) · [Automation beta](https://support.testrail.com/hc/en-us/articles/47020752099988-Best-Practices-Generate-Automation-Test-Code-with-AI) |
| End-to-end / browser | [Playwright](https://playwright.dev/) | Cross-browser automation for web applications; language bindings include JavaScript/TypeScript, Python, Java and .NET | The Test Agents workflow provides planner, generator and healer agents as tools/instructions for supported coding agents; the framework does not itself guarantee a model or independent oracle | Open source, Apache-2.0; hosted services are separate | Testing critical browser journeys, cross-browser behavior and accessibility workflows | Generated/healed tests still need review; an agent can preserve a mistaken expectation. [Test Agents guide](https://github.com/microsoft/playwright/blob/main/docs/src/test-agents-js.md) |
| Mutation testing | [Stryker.NET](https://github.com/stryker-mutator/stryker-net) | Mutates C#/.NET code to check whether tests detect selected behavior changes | No native AI capability is claimed | Open source, Apache-2.0 | Finding weak assertions in .NET test suites | Mutants are a sample of fault types; surviving/equivalent mutants need human interpretation. [Project docs](https://github.com/stryker-mutator/stryker-net) |
| Static analysis / quality | [SonarQube](https://docs.sonarsource.com/) | Static code analysis, code quality/security checks and imported test/coverage reports across supported languages | Current SonarSource documentation describes AI-era code verification and agent guidance; availability and capabilities differ by product, edition and deployment | Free/community and commercial offerings; confirm current edition terms | Enforcing maintainability, security and quality rules in developer workflow and CI | Static analysis and coverage reports do not establish functional correctness, complete security or sufficient tests. [Docs](https://docs.sonarsource.com/) · [Coverage import](https://docs.sonarsource.com/sonarqube-server/2025.1/analyzing-source-code/test-coverage/overview) |
| Performance / load | [Grafana k6](https://grafana.com/docs/k6/latest/) | Scriptable load and performance testing; JavaScript test authoring with OSS and hosted workflows | No native agentic authoring is claimed for the open-source runner | Open-source core (AGPL-3.0); Grafana Cloud is commercial | Versioning workload tests in CI and evaluating thresholds | Load profiles are only useful when they represent a stated workload; hosted scale and features are separate. [Official repo](https://github.com/grafana/k6) |
| Performance / load | [Apache JMeter](https://jmeter.apache.org/) | Load and performance testing for multiple protocols; Java application and plugins | No native AI capability is claimed | Open source, Apache-2.0 | Protocol-based load tests and teams using the JMeter ecosystem | Not a general-purpose business acceptance framework; plugin and distributed-test setup need care. [Project](https://github.com/apache/jmeter) |
| Security testing | [OWASP ZAP](https://www.zaproxy.org/) | Open-source web application security testing and automation | No native AI feature is claimed | Open source, Apache-2.0 | Authorized, scoped security testing in a safe environment | Automated scans miss logic and authorization flaws; never scan systems without permission. [Getting started](https://www.zaproxy.org/getting-started/) |
| AI-assisted coding | [GitHub Copilot](https://docs.github.com/en/copilot/tutorials/write-tests) | IDE and agent experiences across supported repositories and languages | Official tutorial demonstrates test drafting, running and iterating; generated tests may omit requirements | Commercial plans; a free tier and feature access may vary | Accelerating a developer's first draft of focused tests | It is not an independent QA sign-off; review requirements, assertions, access and plan/data terms. [Write tests](https://docs.github.com/en/copilot/tutorials/write-tests) |
| AI-assisted coding | [Claude Code](https://code.claude.com/docs/en/overview) | Repository-aware coding agent using configured terminal and development tools | Can assist with repository workflows and commands available in its environment; this reference does not claim a built-in independent test oracle | Commercial access / plan or API terms vary | Bounded implementation, test execution and failure investigation | It may execute commands with granted permissions; use least privilege and inspect all changes. [Overview](https://code.claude.com/docs/en/overview) |
| AI-assisted coding | [ChatGPT / Codex](https://developers.openai.com/codex/) | General assistant and coding-agent workflows for supported tasks and repositories | Codex can work with code and test-oriented tasks; a separate evaluation guide recommends scoped, continuous evaluation for AI systems | Commercial product; access, limits and model/API charges vary | Drafting code/tests, investigating bugs or evaluating model-powered software | Model-generated tests can share implementation assumptions; protect data and verify current product access. [Codex](https://developers.openai.com/codex/) · [Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices) |
| AI-assisted coding | [Gemini CLI](https://geminicli.com/docs/) | Open-source terminal coding agent for repository-aware work | Documentation covers local-project workflows, hooks and testing commands; it uses configured model access rather than providing test truth | Apache-2.0 CLI; model access and quotas depend on account/provider | Terminal-based code and test workflows in an approved workspace | Verify current quota, model, region and data terms; do not assume another model makes its tests independent. [Docs](https://geminicli.com/docs/) · [Quota and pricing](https://geminicli.com/docs/resources/quota-and-pricing/) |
| AI-assisted API testing | [Postman Agent Mode](https://learning.postman.com/docs/use/agent-mode/overview) | Natural-language assistance over Postman API lifecycle assets | Docs list creating/managing requests, debugging and writing/updating tests; longer-running Cloud tasks have plan-specific isolation and audit behavior | Commercial Postman feature; plan and model account options vary | Updating API collections and testing workflows with reviewable tool access | Review actions and generated checks; confirm which account, data and features the workspace uses. [Official overview](https://learning.postman.com/docs/use/agent-mode/overview) |
| AI test agents | [Playwright Test Agents](https://github.com/microsoft/playwright/blob/main/docs/src/test-agents-js.md) | Agents for planning, generating and healing Playwright browser tests | Official guide supplies an agent workflow; model and runner are configured separately | Playwright open source; chosen model may be paid | Bootstrapping and maintaining browser-test journeys with human review | Healing is a code change, not evidence that the expected behavior is right. [Official guide](https://github.com/microsoft/playwright/blob/main/docs/src/test-agents-js.md) |
| AI test generation | [TestRail AI](https://support.testrail.com/hc/en-us/articles/37119835854484-Quick-Start-Generate-Test-Cases-with-AI) | Drafts test cases from provided requirements inside TestRail | Vendor docs describe case generation and a separate beta for a limited web UI automation scope | Commercial; enabled features and tenant options vary | Helping teams draft cases that testers refine and approve | AI can assume missing rules; review before saving or using cases. Inspect enterprise data policy and audit settings. [Official guide](https://support.testrail.com/hc/en-us/articles/37119835854484-Quick-Start-Generate-Test-Cases-with-AI) |
| LLM / agent evaluation | [Promptfoo](https://github.com/promptfoo/promptfoo) | CLI and framework for LLM evaluations, comparisons and red teaming | Open-source workflows support evaluation of model/application outputs; models and API providers are configured externally | Open source, MIT; model/API usage can cost extra | Regression-testing prompts, model outputs and safety cases | Eval results depend on dataset, rubric and judge; do not treat a score as ground truth. [Official repository](https://github.com/promptfoo/promptfoo) |
| LLM / agent evaluation | [DeepEval](https://github.com/confident-ai/deepeval) | Python evaluation framework for LLM applications and agent trajectories | Open-source metrics can evaluate outputs, retrieval and tool/agent steps; some metrics use model judges | Open source, Apache-2.0; separate hosted offerings may be commercial | Adding repeatable evaluations to Python/pytest-style LLM development | Judge metrics are fallible; validate against human-reviewed examples and task-specific datasets. [Official repository](https://github.com/confident-ai/deepeval) |

## Conventional testing and AI evaluation are different

- **Software tests** check defined behavior, state transitions, contracts and operational properties.
- **LLM evaluations** compare model outputs or trajectories against task-specific datasets, rubrics,
  human judgments or other chosen graders. Nondeterminism makes repeated, representative evaluation
  important; dataset and grader quality matter.
- **AI-generated code tests** still need a requirement source and independent review. A model that
  writes code and tests can reproduce one mistaken premise in both.
- **Agent evaluation** can examine steps, tool choice, arguments, policy compliance and outcomes;
  a final answer score alone can hide unsafe or incorrect intermediate actions.

Primary references: [OpenAI evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices),
[NIST ARIA Evaluation Planning Manual](https://www.nist.gov/publications/aria-evaluation-planning-manual-elements-aria-style-ai-evaluations),
and [NIST evaluation probes for agentic AI](https://www.nist.gov/programs-projects/building-evaluation-probes-agentic-ai).
NIST's material describes evaluation approaches; it does not certify a particular product.

## Delivery, release and operations references

- [DORA software delivery performance metrics](https://dora.dev/guides/dora-metrics/): current
  guidance covers delivery measures such as change lead time, deployment frequency, change failure
  and recovery. Interpret measures in context; they are not individual performance targets.
- [Azure Test Plans](https://learn.microsoft.com/en-us/azure/devops/test/overview?view=azure-devops):
  test suites, exploratory/manual work and automated result integration.
- [Go-live decision record](/ep009/templates/go-live-decision-record.md): record evidence, known
  defects, missing gates, staged options and a human decision owner.
- [Production readiness checklist](/ep009/templates/production-readiness-checklist.md): pair
  functional evidence with security, operations, rollout and recovery checks.

Delivery lead time is end-to-end elapsed time from an agreed start event to production deployment;
it includes queues, review, testing, approval and operational work—not just time spent generating
code. Use the DORA source for its current definitions and avoid mixing incompatible measurement
windows.

## Learning paths

Each path separates essential practice from optional depth. The links are a curated starting point,
not prerequisites or professional certification advice.

### Junior software engineers

- **Essential:** Read the [CTFL syllabus](https://www.istqb.com/certifications/ctfl/syllabus/);
  practice unit tests with [xUnit](https://xunit.net/); use the
  [developer self-validation checklist](/ep009/templates/developer-self-validation-checklist.md).
- **Advanced / optional:** Explore
  [Playwright Test Agents](https://github.com/microsoft/playwright/blob/main/docs/src/test-agents-js.md)
  and mutation testing with [Stryker.NET](https://github.com/stryker-mutator/stryker-net).

### Senior engineers and technical leads

- **Essential:** Connect requirements to tests and code review; review
  [Copilot's test workflow](https://docs.github.com/en/copilot/tutorials/write-tests) and
  [DORA metrics](https://dora.dev/guides/dora-metrics/).
- **Advanced / optional:** Assess
  [NIST ARIA](https://www.nist.gov/publications/aria-evaluation-planning-manual-elements-aria-style-ai-evaluations),
  model evaluation and mutation testing; compare agent context, permissions and independence.

### QA engineers and testers

- **Essential:** Learn test levels and techniques from
  [ISTQB CTFL](https://www.istqb.com/certifications/ctfl/syllabus/); practice risk-based,
  exploratory and acceptance scenarios; use the
  [independent testing prompt](/ep009/templates/independent-testing-agent-prompt.md).
- **Advanced / optional:** Try
  [Playwright agents](https://github.com/microsoft/playwright/blob/main/docs/src/test-agents-js.md),
  [Promptfoo](https://github.com/promptfoo/promptfoo) or
  [DeepEval](https://github.com/confident-ai/deepeval) with reviewed synthetic datasets.

### Business analysts

- **Essential:** Turn business intent into testable examples with the
  [AI-ready user story template](/ep009/templates/ai-ready-user-story.md); distinguish confirmed
  rules from assumptions and give each open decision an owner.
- **Advanced / optional:** Link criteria to independent tests and UAT evidence using
  [Azure Test Plans](https://learn.microsoft.com/en-us/azure/devops/test/overview?view=azure-devops)
  or a team-approved test-management tool.

### Project managers

- **Essential:** Map scope, dependencies, approval queues, risk owners and evidence with the
  [AI-assisted test strategy](/ep009/templates/ai-assisted-test-strategy.md).
- **Advanced / optional:** Read current
  [DORA metric guidance](https://dora.dev/guides/dora-metrics/) and run a documented go-live
  decision that includes rollback and operational ownership.

### Engineering managers

- **Essential:** Define human approval, AI permissions, quality evidence and recovery ownership;
  use the [Agentic SDLC responsibility matrix](/ep009/templates/agentic-sdlc-responsibility-matrix.md).
- **Advanced / optional:** Establish task-specific LLM/agent evaluations, privacy controls and
  delivery measures; use [Promptfoo](https://github.com/promptfoo/promptfoo),
  [DeepEval](https://github.com/confident-ai/deepeval) or the
  [NIST ARIA manual](https://www.nist.gov/publications/aria-evaluation-planning-manual-elements-aria-style-ai-evaluations)
  where appropriate.

## CodeShift links

- [EP003 — Agentic coding](/episodes/ep003)
- [EP004 — Architecture and system design](/episodes/ep004)
- [EP005 — Secure coding](/episodes/ep005)
- [EP006 — Practical system design](/episodes/ep006)
- [EP007 — Code Review 2.0](/episodes/ep007)
- [EP008 — Business Analysis 2.0](/episodes/ep008)
- [EP009 — Testing 2.0 and project delivery](/episodes/ep009)
