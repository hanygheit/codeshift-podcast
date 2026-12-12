import { NEXT_PR_CHECKLIST, REVIEW_RISKS, REVIEW_STEPS } from "./ep007-review-playbook";
import type { BriefPage } from "./executive-briefs";

const page = (
  id: string,
  title: string,
  section: string,
  entries: BriefPage["entries"],
  extra: Partial<BriefPage> = {},
): BriefPage => ({ id, title, section, layout: "canvas", entries, ...extra });

const stepEntries = (from: number, to: number) =>
  REVIEW_STEPS.slice(from, to).map((step) => ({
    title: `${String(REVIEW_STEPS.indexOf(step) + 1).padStart(2, "0")} · ${step.title}`,
    body: `OWNER: ${step.owner}\nAIM: ${step.objective}\nEVIDENCE: ${step.evidence}\nBLOCK: ${step.blockWhen}`,
  }));

export const EP007_BRIEF: BriefPage[] = [
  page(
    "opening-question",
    "Code Review 2.0",
    "01 / THE QUESTION THAT STARTED IT ALL",
    [
      { title: "WOULD YOU APPROVE?", body: "Code you have not read?" },
      { title: "THE CHANGE", body: "An AI-generated pull request awaits a human decision." },
      {
        title: "THE QUESTION",
        body: "If code arrives faster than review, what should review become?",
      },
    ],
    { subtitle: "Rethinking code review in the AI era" },
  ),
  page(
    "uncle-bob",
    "The Original Post: Robert C. Martin",
    "01 / THE QUESTION THAT STARTED IT ALL",
    [
      {
        title: "Robert C. Martin · @unclebobmartin",
        body: "“I don’t review code written by agents. I measure things like test coverage, dependency structure, cyclomatic complexity, module sizes, mutation testing, etc.”",
      },
      {
        title: "What metrics can tell us",
        body: "“Much can be inferred about the quality of the code from those metrics. The code itself I leave to the AI.”",
      },
      {
        title: "The higher-level role",
        body: "“Humans are slow at code. To get productivity we humans need to disengage from code and manage from a higher level.”",
      },
      {
        title: "Discuss the boundary",
        body: "This is a proposal to shift review and management—not a claim that metrics guarantee correctness.",
      },
    ],
    {
      takeaway: "Measure quality signals. Keep requirements, risk and accountability in view.",
    },
  ),
  page(
    "review-before",
    "Do You Agree with Uncle Bob’s Approach?",
    "01 / OPENING AUDIENCE POLL",
    [
      { title: "A. Yes", body: "Automated verification can provide enough confidence." },
      { title: "B. Partially", body: "It depends on complexity and risk." },
      { title: "C. No", body: "Humans should review every changed line." },
      { title: "D. Undecided", body: "I am still thinking it through." },
    ],
    { pollId: "review-before", subtitle: "Vote before we examine the evidence." },
  ),
  page(
    "productivity-paradox",
    "The Productivity Paradox",
    "02 / WHEN CODE REVIEW BECOMES THE BOTTLENECK",
    [
      {
        title: "BEFORE AI · ILLUSTRATIVE",
        body: "4 hours to implement · 120 changed lines · 30 minutes to review.",
      },
      {
        title: "WITH AI · ILLUSTRATIVE",
        body: "20 minutes to generate · 900 changed lines · the same review capacity.",
      },
      { title: "QUEUE", body: "More pull requests wait longer for human attention." },
      { title: "FEEDBACK", body: "Late findings arrive after more dependent work has started." },
      { title: "REWORK", body: "Hidden assumptions become more expensive to unwind." },
      { title: "ASK", body: "Are we accelerating delivery—or generating a larger review backlog?" },
    ],
  ),
  page(
    "modernization",
    "Can Humans Review Every Modernization?",
    "02 / WHEN CODE REVIEW BECOMES THE BOTTLENECK",
    [
      {
        title: "Where volume grows",
        body: "Upgrades · generated tests · refactors · cross-language migrations.",
      },
      {
        title: "A language gap",
        body: "The team may not know the target language well.",
      },
      {
        title: "Microsoft’s published work",
        body: "Agentic, spec-driven C/C++ and Rust modernization.",
        url: "https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/",
      },
      {
        title: "Verify behavior",
        body: "Characterization + differential tests across incremental steps.",
      },
      {
        title: "Keep specialists close",
        body: "Focus specialists on critical paths and compatibility.",
      },
    ],
    {
      takeaway: "A migration claim is not proof of equivalence; verify the behavior that matters.",
    },
  ),
  page(
    "two-perspectives",
    "Two Perspectives. One Approval Decision.",
    "02 / WHEN CODE REVIEW BECOMES THE BOTTLENECK",
    [
      {
        title: "TRADITIONAL HUMAN REVIEW",
        body: "Reads implementation details · catches assumptions · shares context · accountable\nLimits: attention and throughput do not scale with generated volume.",
      },
      {
        title: "VERIFICATION-DRIVEN REVIEW",
        body: "Repeatable checks · measurable evidence · independent reviewers · enforceable gates\nRisks: incomplete requirements, shared blind spots and false confidence.",
      },
    ],
    {
      layout: "comparison",
      cards: true,
      takeaway: "What evidence would make you comfortable approving a change?",
    },
  ),
  page(
    "coverage",
    "Coverage: What Executed Is Not What Was Verified",
    "03 / CAN WE MEASURE SOFTWARE QUALITY?",
    [
      {
        title: "LINE COVERAGE",
        body: "Which executable lines ran? A line can run without its result being checked.",
      },
      {
        title: "BRANCH COVERAGE",
        body: "Which outcomes of a decision ran? Missing branches can hide edge cases.",
      },
      {
        title: "CHANGED-CODE COVERAGE",
        body: "Did this change add tests around the behavior it introduced?",
      },
      {
        title: "WEAK ASSERTION",
        body: "Calling the method and asserting “not null” may miss a wrong total.",
      },
      {
        title: "STRONGER ASSERTION",
        body: "Check the exact behavior, boundary and failure outcome that the requirement names.",
      },
      { title: "REVIEW QUESTION", body: "Which missing scenario would make this test fail?" },
    ],
    {
      subtitle: "Same line coverage can describe very different tests.",
      takeaway: "Executed code is not necessarily verified behavior.",
    },
  ),
  page(
    "mutation-testing",
    "Mutation Testing: Would Your Tests Notice?",
    "03 / CAN WE MEASURE SOFTWARE QUALITY?",
    [
      {
        title: "KILLED OR SURVIVING?",
        body: "A killed mutant fails a test; a survivor may expose a gap—or be equivalent.",
      },
      {
        title: "MUTATION SCORE",
        body: "Killed non-equivalent mutants ÷ mutants considered; interpret with context.",
      },
      {
        title: "COMPLEMENT COVERAGE",
        body: "Tests at 400 and 600 pass both versions; add the boundary at 500.",
      },
    ],
    {
      takeaway: "Mutation testing probes test sensitivity; it cannot invent a missing requirement.",
    },
  ),
  page(
    "dependency-structure",
    "Dependencies Reveal Architectural Direction",
    "03 / CAN WE MEASURE SOFTWARE QUALITY?",
    [
      {
        title: "DEPENDENCY DIRECTION",
        body: "Outer layers depend inward; domain rules stay framework-independent.",
      },
      {
        title: "FITNESS FUNCTIONS",
        body: "Automate boundaries; detect cycles and prohibited dependencies in CI.",
      },
      { title: "TOOLS", body: "ArchUnit · ArchUnitNET · NetArchTest" },
    ],
    {
      takeaway: "A dependency graph is evidence about structure—not about business correctness.",
    },
  ),
  page(
    "cyclomatic-complexity",
    "Cyclomatic Complexity: Count the Paths",
    "03 / CAN WE MEASURE SOFTWARE QUALITY?",
    [
      { title: "EXAMPLE", body: "if premium\n  if expedited\n    if inStock\n      shipNow" },
      {
        title: "MORE DECISIONS",
        body: "Every independent branch adds paths to understand and exercise.",
      },
      { title: "WHAT IT REVEALS", body: "A rough signal for control-flow paths and test effort." },
      {
        title: "WHAT IT DOES NOT",
        body: "It is not a direct defect count or a measure of how hard code is to understand.",
      },
      {
        title: "DISTINGUISH",
        body: "Cognitive complexity estimates comprehension burden; it is not the same metric.",
      },
      {
        title: "REVIEW",
        body: "Investigate sharp changes and simplify paths that obscure the rule.",
      },
    ],
  ),
  page(
    "module-sizes",
    "Module Size: Look for Cohesion, Not a Magic Limit",
    "03 / CAN WE MEASURE SOFTWARE QUALITY?",
    [
      {
        title: "ONE LARGE CLASS",
        body: "Pricing, persistence, email and retries change for unrelated reasons.",
      },
      {
        title: "FOCUSED COMPONENTS",
        body: "Each unit has a clear responsibility and a smaller behavior surface.",
      },
      {
        title: "ASK ABOUT COHESION",
        body: "Do these methods change together to serve one purpose?",
      },
      {
        title: "WATCH THE DIFF",
        body: "Change size is a reviewability signal, not a universal line-count threshold.",
      },
      {
        title: "AI OVER-ENGINEERING",
        body: "Extra wrappers and abstractions can add files without reducing coupling.",
      },
      {
        title: "REVIEW",
        body: "Prefer the smallest design that gives the change a coherent home.",
      },
    ],
  ),
  page(
    "quality-signals",
    "Additional Signals: Useful Together, Misleading Alone",
    "03 / CAN WE MEASURE SOFTWARE QUALITY?",
    [
      {
        title: "READABILITY",
        body: "Cognitive complexity · duplication · maintainability trends.",
      },
      { title: "STATIC ANALYSIS", body: "SonarQube · Roslyn analyzers · ESLint · CodeQL." },
      {
        title: "SECURITY",
        body: "Dependency vulnerabilities · secret exposure · security scanning.",
      },
      { title: "OPERATIONS", body: "Performance regressions · realistic load · observability." },
      {
        title: "COMPARE",
        body: "Use a project baseline, change context and risk—not a universal score.",
      },
      {
        title: "LIMIT",
        body: "A clean tool report cannot establish that the feature solves the right problem.",
      },
    ],
  ),
  page(
    "quality-dashboard",
    "A Green Dashboard Is Evidence, Not a Verdict",
    "03 / CAN WE MEASURE SOFTWARE QUALITY?",
    [
      { title: "TESTS PASSED", body: "100% · simulated" },
      { title: "LINE COVERAGE", body: "98% · simulated" },
      { title: "MUTATION SCORE", body: "95% · simulated" },
      { title: "ARCHITECTURE VIOLATIONS", body: "0 · simulated" },
      { title: "CRITICAL FINDINGS", body: "0 · simulated" },
      { title: "DUPLICATION", body: "1.2% · simulated" },
    ],
    {
      subtitle: "Would you approve this Pull Request based on these results?",
      takeaway: "Interpret metrics together, against a baseline and the change’s actual risk.",
    },
  ),
  page(
    "separate-author-reviewer",
    "Separate the Author from the Reviewer",
    "04 / AI REVIEWING AI",
    [
      { title: "1 · HUMAN", body: "Requirements and acceptance examples" },
      { title: "2 · IMPLEMENTATION AGENT", body: "Proposed code and tests" },
      { title: "3 · AUTOMATION", body: "Repeatable tests, scans and quality gates" },
      { title: "4 · INDEPENDENT REVIEWER", body: "Fresh inspection against the requirements" },
      { title: "5 · SPECIALISTS", body: "Security, architecture, performance and domain" },
      { title: "6 · HUMAN", body: "Risk decision, approval and ownership" },
    ],
    { takeaway: "The author should not be the only judge of its own work." },
  ),
  page(
    "independent-review",
    "Independent Review Adds Perspective, Not Certainty",
    "04 / AI REVIEWING AI",
    [
      { title: "SELF-REVIEW", body: "Fast feedback; shares the original context and assumptions." },
      {
        title: "FRESH CONTEXT",
        body: "A separate reviewer can challenge the implementation’s framing.",
      },
      {
        title: "CROSS-MODEL",
        body: "A different model may reveal different issues—and still share blind spots.",
      },
      {
        title: "SPECIALIZED AGENTS",
        body: "Split architecture, tests, security, performance and business logic.",
      },
      {
        title: "DEFAULT",
        body: "Use a dedicated independent reviewer; add another model for higher-risk work.",
      },
      {
        title: "REVIEW THE REVIEW",
        body: "Verify findings against code and requirements; record what was not inspected.",
      },
    ],
    { takeaway: "Agreement between models is not proof that the change is correct." },
  ),
  page("reviewer-team", "A Review Team with Distinct Responsibilities", "04 / AI REVIEWING AI", [
    { title: "ARCHITECTURE", body: "Dependency direction · boundaries · unnecessary complexity." },
    { title: "SECURITY", body: "Authorization · sensitive data · defensive checks." },
    { title: "TESTING", body: "Missing cases · weak assertions · boundaries." },
    { title: "PERFORMANCE", body: "Resource use · query patterns · realistic scale." },
    { title: "BUSINESS LOGIC", body: "Acceptance criteria · domain rules · outcomes." },
    { title: "MAINTAINABILITY", body: "Readability · duplication · complexity · abstractions." },
  ]),
  page(
    "actionable-ai-review",
    "What Makes an AI Review Finding Useful?",
    "04 / AI REVIEWING AI",
    [
      { title: "WEAK", body: "“This might be a problem. Consider improving it.”" },
      { title: "ACTIONABLE", body: "Severity · file and line · specific concern · evidence." },
      { title: "REPRODUCE", body: "Add a failing test or concrete reproduction when possible." },
      { title: "RECOMMEND", body: "Describe a correction without silently rewriting the change." },
      { title: "DISCLOSE", body: "State uncertainty, disagreement and unreviewed areas." },
      {
        title: "DO NOT INVENT",
        body: "A reviewer must not report a finding without evidence in context.",
      },
    ],
    { takeaway: "Ask for a review report; keep the reviewer in read-only mode." },
  ),
  page(
    "pr-requirement",
    "The Requirement: Free Shipping at EGP 500",
    "05 / EVERYTHING IS GREEN. WHAT COULD STILL GO WRONG?",
    [
      {
        title: "BUSINESS RULE",
        body: "Customers receive free shipping on orders of EGP 500 or more.",
      },
      {
        title: "ILLUSTRATIVE C#",
        body: "if (order.Subtotal >= 500m)\n    return Shipping.Free;\n\nreturn Shipping.Standard;",
      },
      { title: "TESTS", body: "Subtotal 400 → standard shipping\nSubtotal 600 → free shipping" },
      { title: "THE REVIEW QUESTION", body: "Which “order total” does the business rule mean?" },
    ],
    {
      subtitle: "The implementation follows one plausible reading. Hold the full context for now.",
    },
  ),
  page(
    "pr-dashboard",
    "Simulated Pull Request: Everything Is Green",
    "05 / EVERYTHING IS GREEN. WHAT COULD STILL GO WRONG?",
    [
      { title: "AUTOMATED TESTS", body: "100% passed" },
      { title: "CODE COVERAGE", body: "98%" },
      { title: "MUTATION SCORE", body: "95%" },
      { title: "STATIC + ARCHITECTURE", body: "Passed" },
      { title: "SECURITY SCAN", body: "Passed" },
      { title: "INDEPENDENT AI REVIEWS", body: "Approved · two models" },
    ],
    {
      subtitle: "SIMULATED PULL REQUEST · All displayed results are illustrative.",
      takeaway: "Vote before we reveal the missing business context.",
    },
  ),
  page(
    "approve-pr",
    "Would You Approve This Pull Request?",
    "05 / AUDIENCE CHALLENGE · VOTE BEFORE THE REVEAL",
    [
      { title: "A. Approve and merge.", body: "" },
      { title: "B. Request additional tests.", body: "" },
      { title: "C. Clarify the business requirements first.", body: "" },
      { title: "D. Perform a detailed implementation review first.", body: "" },
    ],
    {
      pollId: "approve-pr",
      subtitle: "Simulated change · discuss what the green evidence establishes.",
    },
  ),
  page(
    "challenge-reveal",
    "The Missing Requirement Changes the Result",
    "05 / EVERYTHING IS GREEN. WHAT COULD STILL GO WRONG?",
    [
      { title: "POLICY", body: "Eligibility uses the order total after discounts." },
      { title: "EXAMPLE", body: "EGP 550 subtotal − EGP 75 discount = EGP 475." },
      { title: "EXPECTED", body: "EGP 475 is below the threshold; charge shipping." },
      { title: "ACTUAL", body: "Pre-discount EGP 550 grants free shipping." },
      {
        title: "TEST THE BOUNDARY",
        body: "After-discount totals 499 → paid · 500 → free · 501 → free.",
      },
      {
        title: "WHY CHECKS MISSED IT",
        body: "Tests repeated the assumption; metrics cannot infer an unstated rule.",
      },
    ],
    { takeaway: "Independent reviewers cannot recover business context they were never given." },
  ),
  page(
    "beyond-green",
    "Beyond This Example: What Can Green Checks Miss?",
    "05 / EVERYTHING IS GREEN. WHAT COULD STILL GO WRONG?",
    [
      {
        title: "WRONG ASSUMPTION",
        body: "The implementation and tests agree on an incomplete rule.",
      },
      { title: "CONCURRENCY", body: "Races may appear only under overlapping requests." },
      { title: "PERFORMANCE", body: "A local test may not expose realistic production load." },
      { title: "DATA CONSISTENCY", body: "Partial failure can leave related records out of sync." },
      { title: "INTEGRATION", body: "A dependency behaves differently at the real boundary." },
      { title: "ASK", body: "Who verifies that we are solving the right problem?" },
    ],
    { takeaway: "Quality evidence is only as good as the outcome it was asked to verify." },
  ),
  page(
    "playbook-workflow",
    "Recommended Workflow: Defend the Outcome",
    "06 / THE PRACTICAL PLAYBOOK",
    [
      {
        title: "01 · DETAILED USER STORIES",
        body: "AI drafts the stories. People verify rules, acceptance criteria and edge cases for coding and testing.",
      },
      {
        title: "02 · AGENTIC CODING WORKFLOW",
        body: "Humans approve the plan. One agent codes; a separate reviewer agent inspects every changed line.",
      },
      {
        title: "03 · FULL-COVERAGE UNIT TESTING",
        body: "Test changed branches and failure paths. Run the full suite before each PR; use mutation testing to find weak tests.",
      },
      {
        title: "04 · ENFORCED QUALITY GATES",
        body: "Check security, dependencies, complexity and architecture. Block merge if a required check fails.",
      },
      {
        title: "05 · CODE DEFENSE · HUMAN",
        body: "Why this design over a simpler one? What fails first at 10× load? Which critical paths need line-by-line human review?",
      },
    ],
    {
      subtitle:
        "CodeShift’s recommendation, inspired by this discussion—not a framework authored or endorsed by Uncle Bob.",
      takeaway: "Defend the decision. Own the outcome.",
    },
  ),
  page(
    "playbook-steps-1-5",
    "Playbook 01–05: Specify, Plan, Test, Measure, Structure",
    "06 / THE PRACTICAL PLAYBOOK · HUMAN + AUTOMATION",
    stepEntries(0, 5),
  ),
  page(
    "playbook-steps-6-10",
    "Playbook 06–10: Review, Gate, Decide, Validate, Release",
    "06 / THE PRACTICAL PLAYBOOK · INDEPENDENT + ACCOUNTABLE",
    stepEntries(5, 10),
  ),
  page(
    "risk-matrix",
    "Review Depth Should Follow Risk",
    "06 / THE PRACTICAL PLAYBOOK",
    REVIEW_RISKS.map((risk) => ({
      title: `${risk.level} RISK`,
      body: `${risk.examples}\nReview: ${risk.review}`,
    })),
    {
      takeaway: "Adapt this starting point to impact, sensitivity, reversibility and blast radius.",
    },
  ),
  page("review-responsibilities", "Who Reviews What?", "06 / THE PRACTICAL PLAYBOOK", [
    { title: "Implementation agent", body: "Proposes code, tests and a change summary." },
    {
      title: "Independent reviewer",
      body: "Reports evidence-based findings against requirements.",
    },
    { title: "CI / automation", body: "Runs repeatable checks and enforced gates." },
    { title: "Software engineer", body: "Inspects risk, resolves conflicts and owns approval." },
    {
      title: "Tech lead / architect",
      body: "Owns structural standards and high-impact trade-offs.",
    },
    { title: "Product / domain expert", body: "Confirms business rules and intended outcomes." },
  ]),
  page(
    "next-pull-request",
    "Your Next Pull Request: The Screenshot Checklist",
    "06 / THE PRACTICAL PLAYBOOK",
    NEXT_PR_CHECKLIST.map((item, index) => ({
      title: `${String(index + 1).padStart(2, "0")} · ${item}`,
      body: "",
    })),
    {
      takeaway: "If the answer is unknown, name the evidence or owner needed before approval.",
    },
  ),
  page(
    "what-changes",
    "Where Do We Agree with Uncle Bob?",
    "07 / WHERE DO WE AGREE?",
    [
      {
        title: "Automate repetition",
        body: "Move consistent checks to systems that run every time.",
      },
      {
        title: "Improve test strength",
        body: "Invest in assertions, boundaries and independent acceptance tests.",
      },
      {
        title: "Separate verification",
        body: "Do not let the implementation agent be the only reviewer.",
      },
      {
        title: "Scale human attention",
        body: "Inspect more deeply as impact, uncertainty and risk rise.",
      },
      { title: "Keep ownership", body: "A human remains accountable for approval and outcomes." },
    ],
    { takeaway: "Less repetitive inspection does not mean less engineering responsibility." },
  ),
  page(
    "review-after",
    "Do You Agree with Uncle Bob’s Approach?",
    "07 / CLOSING AUDIENCE POLL",
    [
      { title: "A. Yes", body: "Automated verification can provide enough confidence." },
      { title: "B. Partially", body: "It depends on complexity and risk." },
      { title: "C. No", body: "Humans should review every changed line." },
      { title: "D. Undecided", body: "I am still thinking it through." },
    ],
    {
      pollId: "review-after",
      subtitle: "Same question and options. Compare aggregate responses—not individual voters.",
    },
  ),
  page(
    "takeaways",
    "Five Takeaways for the AI Era",
    "07 / THINK BEYOND THE CODE",
    [
      {
        title: "Generation is faster",
        body: "Review capacity does not automatically scale with it.",
      },
      { title: "Evidence matters", body: "Metrics show signals, not complete correctness." },
      { title: "Context matters", body: "Reviewers need the real requirements and edge cases." },
      { title: "Risk sets depth", body: "Human inspection should follow impact and uncertainty." },
      { title: "Ownership remains", body: "A person must own approval, release and recovery." },
      { title: "Discussion + Q&A", body: "Bring a review decision from your own team." },
    ],
    {
      last: true,
      takeaway: "The more code AI writes, the more important it becomes to know what to verify.",
    },
  ),
];
