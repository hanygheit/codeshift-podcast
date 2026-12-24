# Agentic SDLC Responsibility Matrix

R = performs / contributes · A = accountable human decision owner · C = consulted · I = informed.
AI can assist or execute bounded work; it is never the accountable approver.

| Activity | BA | Developer | Architect | QA / Tester | Project Manager | Eng. Lead | DevOps / SRE | AI agents |
|---|---|---|---|---|---|---|---|---|
| Business discovery and requirements | A/R | C | C | C | C | I | I | C: summarize / find ambiguity |
| AI-ready stories and acceptance | A/R | C | C | C | C | I | I | C: draft examples |
| Planning, estimation and risk | C | C | C | C | A/R | C | C | C: analyze dependencies |
| Architecture and system design | C | R | A/R | C | I | C | C | C: explore alternatives |
| Test strategy and test planning | C | R | C | A/R | C | C | C | C: propose risk cases |
| Secure agentic development | C | A/R | C | C | I | C | C | R: bounded implementation |
| Developer self-validation | I | A/R | C | C | I | C | C | C: draft / run allowed checks |
| Independent code review | I | C | C | C | I | A/R | C | C: evidence-backed findings |
| Automated checks and gates | I | R | C | R | I | C | A/R | C: run / report permitted checks |
| Independent software testing | C | C | C | A/R | I | C | C | C: requirements-led scenarios |
| Business validation and UAT | A/R | C | I | R | C | I | I | C: prepare safe test evidence |
| Release readiness and go-live | C | C | C | C | R | A | R | I: summarize evidence only |
| Deployment and monitoring | I | C | C | C | I | C | A/R | C: observe within permissions |
| Feedback and improvement | C | R | C | C | R | A | R | C: cluster feedback safely |

Adapt assignments to team size, domain and regulation. In a small team one person may wear several
hats; separate review or approval when risk, independence or policy requires it. Never delegate
business acceptance, risk acceptance or production authorization to a model.
