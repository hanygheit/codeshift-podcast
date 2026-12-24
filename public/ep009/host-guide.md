# EP009 Host Guide — 60-Minute Run of Show

**The Code Is Done. Are We Ready to Go Live?**  
Saturday, 26 December 2026 · 7:00 PM Cairo time (UTC+2) · 60 minutes  
Live discussion · practical demonstration · audience polls · Q&A  
Language: Arabic conversation with English technical terms and learning materials.

**YouTube:** [Open the EP009 live page](https://youtube.com/live/IRY9T3MclaE)  
If the scheduled YouTube page offers a reminder control, use it to set a personal reminder. This
guide does not claim that a recording, transcript or post-event summary exists.

**Guest:** Ahmed Abdelkader — Business Analyst & Delivery Professional | Software Quality |
Relationship Management · [LinkedIn](https://www.linkedin.com/in/ahmedabdelkader1/)  
His background spans Business Analysis, Software Testing and Project Management.

**Hosts:** [Hany Saad](https://www.linkedin.com/in/hanysaad/) ·
[Ahmed Mamdoh](https://www.linkedin.com/in/ahmed-mamdoh-8563495a/)

## Run of show

| Time | Section | Presenter guidance |
|---|---|---|
| 00:00–04:00 | Connect the CodeShift journey | Briefly connect EP001–EP008. Ask why delivery still takes time after code generation. Put the opening release decision to the audience; do not reveal a simplistic right answer. |
| 04:00–10:00 | One journey, three perspectives | Invite the guest to describe lessons across BA, testing and project delivery. Ask where collaboration breaks down and what developers can learn from each discipline. |
| 10:00–17:00 | Quality starts before coding | Use the illustrative transfer story. Ask which rules are confirmed, what can be tested, and who owns missing policy. Link acceptance criteria to tests; discuss idempotency and partial failure without prescribing financial policy. |
| 17:00–29:00 | Who owns quality? | Contrast QA (process-oriented prevention and improvement) with QC (evaluating work products); neither makes testing one team's job. Compare developer self-validation with independent testing, manual/exploratory with automation, test levels and risk-based test types. Explain coverage, mutation testing, and severity (impact) versus priority (work order) without universal role boundaries. Run Poll 1 and discuss the spread of views. |
| 29:00–40:00 | Testing 2.0 | Show where AI can draft, generate, maintain and investigate tests. Contrast coding, review and testing agents. Ask how same-context assumptions can correlate; distinguish testing AI-generated code from evaluating AI-powered software. |
| 40:00–47:00 | Toolbox and demonstration | Classify conventional tools, AI-assisted features, test agents and LLM evaluations. Run the seven-minute local demo; ask the guest to supply one requirement-led counterexample before fixing the defect. |
| 47:00–55:00 | Why projects still run late | Separate code generation time from end-to-end delivery lead time. Discuss dependencies, changed scope, review, UAT, approval, rework and recovery. Run Poll 2; compare perspectives and make missing facts explicit. |
| 55:00–60:00 | Q&A and takeaways | Ask one actionable question by role. Name the next action and close on the shared-responsibility line. |

## Discussion questions

### Guest journey

- What did testing teach you about the difference between a requirement and its implementation?
- Which assumptions do business and delivery teams most often discover too late?
- How can a developer help analysts and testers make a story easier to validate?
- How should teams coordinate when AI drafts artifacts for several roles?

### Requirements and quality

- Which transfer rule needs a business owner before engineering can safely choose behavior?
- What evidence would distinguish a completed transfer from a pending or failed one?
- When should a failure become a release blocker, and who decides?
- Which checks belong with the developer, an independent tester, the business or operations?

### AI and independence

- Can two agents be independent if they receive the same incomplete specification?
- What context should an independent tester receive first?
- Which test data must never be placed in a prompt?
- What makes an LLM evaluation dataset representative enough for a stated use?

### Delivery

- Which non-coding queue dominates lead time in your team?
- What can be staged, monitored or reversed if UAT or performance evidence is incomplete?
- Which delivery signal measures a team outcome instead of generated volume?

## Polls: host instructions

Polls are previewed on the slides and are not opened automatically.

1. Open [EP009 presentation](https://codeshift-podcast.lovable.app/episodes/ep009/slides) at
   `?slide=testing-handoff` or `?slide=production-go-live`.
2. Choose **Host**, enter the show's poll PIN, and open voting. The PIN is a public soft gate, not a
   security credential; audience identity is browser-generated. Treat results as a live show-of-hands,
   not research data.
3. The slide refreshes live counts while open. Pause or end voting before moving on if needed. Use the
   QR shown by the slide or the `/poll` page for audience access.
4. Discuss why participants chose an option. Do not frame the poll as a certification or announce a
   universal correct answer where the business context is missing.
5. **End live** makes results visible; otherwise results become available at the scheduled end
   (60 minutes after the 7:00 PM Cairo start). Review the current panel controls before the show.

### Poll 1 — testing handoff

Ask when a developer should hand a feature to the testing team. Invite people to explain what their
team means by “done,” who validates acceptance, and which checks are risk-dependent.

Options: **A. When implementation is complete.** **B. After manually testing the main scenarios.**
**C. When unit tests and automated checks pass.** **D. After validating acceptance criteria,
relevant scenarios, and applicable automated checks.**

### Poll 2 — go-live challenge

The scenario has incomplete UAT and performance testing plus a known rare defect despite completed
review, 100% unit coverage and green automated/security gates. Compare approval, delay, staged rollout
and request-more-information choices. Ask for impact, severity, compliance, containment, rollback,
monitoring and decision-owner evidence before choosing.

## Seven-minute demonstration

Run only on a local synthetic-data project. The flawed implementation is an isolated learning
example in `public/ep009/demo/`; it is not application code, a financial integration or a realistic
ledger.

| Elapsed | Action |
|---|---|
| 00:00–00:40 | Read the business rule and acceptance examples. Ask the guest which missing rule they would clarify. |
| 00:40–01:40 | Run the narrow initial checks. They verify debit and completion, not the full business invariant. |
| 01:40–02:30 | Show the isolated flawed method: the destination is never credited. |
| 02:30–03:40 | Run the independent source-derived check; it catches the missing credit. |
| 03:40–05:20 | Review the corrected method and run its invariant-focused checks. |
| 05:20–07:00 | Discuss what remains out of scope: durable atomicity, concurrent requests, retries, idempotency persistence, security and reconciliation. |

**Expected demo behavior:** the narrow initial assertions pass against the flawed example; the
independent invariant fails against that example; the same invariant passes against the corrected
example. The demo runner reports the expected failure explicitly. Do not call this production-ready
financial software.

## Close

- **Software engineers:** validate the code and tests they ship, including AI-generated work.
- **Testers and QA:** bring independent evidence and risk-focused challenge.
- **Business analysts:** make rules, outcomes and unanswered questions visible.
- **Project managers:** manage dependencies, changing scope and decision queues.
- **Engineering leaders and organizations:** own the release decision, recovery and feedback loop.

> Writing working code is one responsibility. Delivering reliable software is a shared
> responsibility.

## Follow-up assets

- [Agentic SDLC reference](/ep009/agentic-sdlc-reference.md)
- [Testing toolbox and learning paths](/ep009/testing-toolbox.md)
- [Templates](/ep009/templates/ai-ready-user-story.md)
- [Prompt library](/ep009/agentic-sdlc-prompts.md)
- [Demo README](/ep009/demo/README.md)
