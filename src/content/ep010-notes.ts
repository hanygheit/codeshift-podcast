export type EpisodeNote = {
  main: string;
  discussion?: string[];
  evidence: string[];
  questions: string[];
  interaction?: string;
  transition?: string;
  duration: number;
  deeper?: string;
};

const draft = (
  duration: number,
  main: string,
  evidence: string[] = [],
  questions: string[] = [],
): EpisodeNote => ({
  main,
  evidence,
  questions,
  duration,
});

export const EP010_NOTES: Record<string, EpisodeNote> = {
  cover: {
    ...draft(
      0.5,
      "Open the 10th Episode Special.",
      ["Saturday 2 January 2027 · 7:00 PM Cairo · 60 minutes"],
      ["What should an engineer learn for 2027?"],
    ),
    discussion: ["Frame the question: what changes, what remains, what becomes evidence?"],
  },
  "hired-to-do": draft(
    1,
    "If agents can implement and test, the hired work moves toward judgment and ownership.",
    ["CodeShift recommendation: make judgment visible through a spec, decision and evidence."],
    ["Which responsibility becomes more valuable?"],
  ),
  "time-capsule": draft(
    1.5,
    "Revisit EP001–EP003 and mark which recommendations remain valid.",
    [
      "EP001: judgment is not cheap.",
      "EP002: six packages became five.",
      "EP003: longer autonomous runs require success and stop conditions.",
    ],
    ["What was right, what needs emphasis, what needs reconsideration?"],
  ),
  "nine-episodes": draft(
    1,
    "Every prior episode occupies a stage or responsibility in one engineering system.",
    ["EP001–EP009 archive"],
    ["Where did each episode change your work?"],
  ),
  "timeline-2026": draft(
    2,
    "Separate each linked source's fact and evidence label from CodeShift's interpretation.",
    ["The ten on-air dates span February, May, July, August, October, November and December."],
  ),
  "evidence-agents": draft(1.5, "Show the move from one chat to supervised teams of agents.", [
    "Codex app · Claude Code agent teams · Antigravity 2.0",
  ]),
  "evidence-platforms": draft(1.5, "Keep MCP and Azure/Microsoft claims separate."),
  "evidence-models": draft(
    1,
    "Explain why stronger models change specifications and stop conditions.",
  ),
  "agent-stack": draft(
    2,
    "Walk through the engineering system from prompt to validation using a database-column example.",
  ),
  "hosts-verdict": draft(2, "Reveal Hany's and Ahmed's own most useful and overrated tools."),
  "assistant-to-system": draft(0.5, "Move from autocomplete to bounded autonomous execution."),
  "agentic-sdlc": draft(
    1.5,
    "Present Anthropic's playbook as a vendor playbook and mark human decisions.",
  ),
  "value-chain": draft(1, "Pin bottlenecks to EP004–EP009."),
  "software-factory": draft(
    4.5,
    "Lead a debate over which project can enter a software factory first.",
  ),
  "defend-solution": draft(
    1,
    "Use the cancel-order scenario to test whether the agent-built solution is defendable.",
  ),
  "ask-codeshift": draft(
    2.5,
    "Open the local search. Try production credentials, then the laptop question. Only search runs; answers are prepared and the architecture is illustrative.",
  ),
  "what-differentiates": draft(
    2,
    "Ask whether a .NET backend developer should accept a React screen task with AI.",
  ),
  "skill-shapes": draft(1, "Contrast I, T, Pi and comb-shaped models."),
  "comb-engineer": draft(1.5, "Explain the broad bar, cross-cutting bands and five groups."),
  "six-to-five": draft(2, "Map EP002's six packages to the five EP010 skill groups."),
  "comb-profiles": draft(0.5, "Walk across illustrative profiles."),
  "depth-or-dependency": draft(2.5, "Contrast borrowing capability with independent expertise."),
  "comb-builder": draft(
    1,
    "Compare junior full-stack to technical lead. Adjust one depth and explain how the weighted gaps change.",
  ),
  "three-ai-skills": draft(
    0.5,
    "Separate using AI, engineering AI-assisted workflows and building AI products.",
  ),
  "job-titles": draft(
    1.5,
    "Challenge stack titles and introduce outcome and emerging-role titles.",
  ),
  "guess-the-job-title": draft(1.5, "Run live poll 1; do not reveal the static answer."),
  "guess-more-titles": draft(
    2.5,
    "Read the illustrative rounds 2–4 clues; ask for answers in YouTube chat.",
  ),
  "guess-answers": draft(0.5, "Reveal the role families, then compare the responsibilities."),
  "hiring-check": draft(
    2,
    "Compare role titles by scope, ownership and evidence; do not present this as a market survey.",
  ),
  "first-25-hours": draft(
    2.5,
    "Present the illustrative shared persona. Keep results hidden until both plans have been shown.",
  ),
  "host-plans": draft(
    6.5,
    "Compare Plan A and Plan B. Return to the poll for the audience result, then discuss moving 10 hours in each.",
  ),
  "next-100-hours": draft(1.5, "Present starting plans and point to the viewer planner."),
  "career-decisions": draft(0.5, "Run the three quick audience choices."),
  "portfolio-2027": draft(
    1.5,
    "Contrast a traditional repository portfolio with evidence of engineering judgment.",
  ),
  "first-steps": draft(2.5, "Give the five steps to prepare for 2027."),
  closing: draft(1, "Answer the opening question and close with Think Beyond the Code."),
};
