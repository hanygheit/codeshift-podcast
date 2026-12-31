const SHARED_SKILLS = [
  "Business analysis & domain knowledge",
  "Requirements engineering",
  "Problem framing",
  "Critical thinking",
  "Engineering judgment & trade-offs",
  "Communication",
  "Collaboration",
  "Ownership",
  "Continuous learning",
];

const DISCIPLINES = [
  {
    title: "Computer science & programming foundations",
    skills: [
      "Programming concepts",
      "Object-oriented design",
      "Data structures",
      "Algorithms & complexity",
      "Problem solving & debugging",
      "Operating systems",
      "Networking & HTTP",
      "Database fundamentals",
      "Concurrency & threads",
      "Security fundamentals",
    ],
  },
  {
    title: "Core software development",
    skills: [
      "Frontend development",
      "Backend development",
      "APIs & integrations",
      "Data modeling & access",
      "Clean code & SOLID",
      "Git & collaboration",
      "Testing & automation",
      "Code review",
      "CI/CD pipelines",
      "Docker & deployment",
    ],
  },
  {
    title: "AI literacy & agentic coding",
    skills: [
      "LLMs & their limits",
      "Prompt engineering",
      "Context engineering",
      "Spec-driven development",
      "Agent instructions & skills",
      "Tool use & MCP",
      "Agent workflows",
      "Harnesses & hooks",
      "Permissions & guardrails",
      "AI output verification",
    ],
  },
  {
    title: "System design & software architecture",
    skills: [
      "Architecture & patterns",
      "Design trade-offs",
      "Distributed systems",
      "Messaging & events",
      "Data stores & caching",
      "Cloud infrastructure",
      "Container orchestration",
      "Performance & scale",
      "Reliability & observability",
      "Application security",
    ],
  },
  {
    title: "Developing AI applications",
    skills: [
      "Model APIs & integration",
      "Embeddings & vector search",
      "RAG pipelines",
      "Tool & function calling",
      "AI agents & orchestration",
      "State & memory",
      "Evaluation & testing",
      "AI observability",
      "AI safety & security",
      "Cost & latency",
    ],
  },
];

const SKILL_NOTES: Record<string, string> = {
  "Frontend development":
    "Build UIs with at least one stack; compare alternatives by use case and trade-offs.",
  "Backend development":
    "Build APIs with at least one stack; compare alternatives by use case and trade-offs.",
};

export function AgenticSkillsModel() {
  return (
    <figure
      aria-labelledby="skills-model-title"
      className="overflow-hidden rounded-3xl border bg-[#07182b] text-white shadow-card"
    >
      <header className="flex flex-col gap-3 px-5 py-6 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal">
            Skills for the AI era
          </p>
          <h2 id="skills-model-title" className="mt-2 text-2xl font-bold sm:text-3xl">
            The agentic software engineer
          </h2>
        </div>
        <p className="text-sm text-slate-300">5 disciplines · 50 technical skills</p>
      </header>

      <div className="bg-teal-300 px-5 py-6 text-slate-950 sm:px-8">
        <h3 className="text-center font-mono text-xs font-bold uppercase tracking-[0.16em]">
          Shared engineering skills
        </h3>
        <ul className="mt-4 flex flex-wrap justify-center gap-2">
          {SHARED_SKILLS.map((skill) => (
            <li
              key={skill}
              className="rounded-full border border-slate-950/15 bg-white/70 px-3 py-1.5 text-center text-sm font-medium"
            >
              {skill}
            </li>
          ))}
        </ul>
      </div>

      <ol className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-5">
        {DISCIPLINES.map((discipline, index) => (
          <li key={discipline.title} className="rounded-2xl bg-sky-50 p-4 text-slate-950">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-teal-800">
              Discipline {String(index + 1).padStart(2, "0")}
            </p>
            <h3 className="mt-2 min-h-12 text-base font-bold leading-snug">{discipline.title}</h3>
            <ul className="mt-3 divide-y divide-sky-900/10 border-t border-sky-900/20">
              {discipline.skills.map((skill) => (
                <li key={skill} className="py-2 text-sm leading-snug">
                  <span>{skill}</span>
                  {SKILL_NOTES[skill] && (
                    <span className="mt-1 block text-xs text-slate-700">{SKILL_NOTES[skill]}</span>
                  )}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <figcaption className="px-5 pb-5 text-xs leading-relaxed text-slate-300 sm:px-8">
        A capability map, not a linear curriculum: build depth in a specialty while keeping
        foundational and shared engineering skills broad.
      </figcaption>
    </figure>
  );
}
