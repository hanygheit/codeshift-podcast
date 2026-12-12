# Code Review 2.0 — Review Risk Matrix

This is an adaptable starting point, not a universal policy. Classify the change before choosing
review depth. Raise the classification if multiple risks combine or uncertainty is high.

| Level | Examples | Minimum evidence | Human involvement |
|---|---|---|---|
| **Low** | Documentation, formatting, isolated copy or cosmetic change | Diff review, relevant checks, independent AI review where policy requires | Approval follows team policy; confirm no hidden behavior change |
| **Medium** | Routine business feature, localized API or ordinary refactor | Tests on final revision, acceptance examples, independent review, baseline comparison | Targeted inspection of changed behavior and integration points |
| **High** | Authentication, authorization, payments, sensitive data, database migration, broad dependency change | Independent verification, security / architecture / data checks, rollback and monitoring plan | Detailed review by a qualified engineer and relevant specialist |
| **Critical** | Irreversible operations, destructive data changes, safety-critical behavior or very large blast radius | Independent validation, rehearsed recovery, controlled rollout, explicit risk acceptance | Multiple qualified human reviewers; named accountable approver |

## Escalate when

- The change affects identities, permissions, money, sensitive data or irreversible state.
- Requirements are disputed, incomplete or depend on undocumented domain knowledge.
- The diff crosses several service or architecture boundaries.
- Automated checks have low confidence, gaps, unusual exceptions or meaningful surviving mutants.
- Reviewers disagree or cannot reproduce a material finding.
- Rollback, data recovery or monitoring ownership is unclear.

## Record the decision

- **Impact and affected users:**
- **Sensitivity and security implications:**
- **Complexity and boundary count:**
- **Reversibility and blast radius:**
- **Automated evidence and its limits:**
- **Human reviewers / specialists required:**
- **Accepted risks, owner and rationale:**
- **Rollout, rollback and monitoring plan:**
