export const COMPETENCY_DEPTH = [
  "0 · Not yet",
  "1 · Know",
  "2 · Understand",
  "3 · Apply",
  "4 · Validate",
  "5 · Own",
] as const;

export type CareerProfile =
  | "Student or graduate"
  | "Junior full-stack"
  | "Senior backend"
  | "AI-native engineer"
  | "AI application engineer"
  | "Solution architect"
  | "Technical lead";

export const categories = {
  foundations: "Engineering Foundations",
  development: "Software Development",
  agentic: "Agentic Coding",
  architecture: "System Design & Architecture",
  genai: "AI Application Development",
  domain: "Domain knowledge",
  project: "Practical project",
};
export type Category = keyof typeof categories;
export type Plan = Record<Category, number>;
export const categoryKeys = Object.keys(categories) as Category[];
export const competencies = [
  ["cs", "Computer science fundamentals", "foundations", "CS"],
  ["programming", "Programming & debugging", "foundations", "Debug"],
  ["frontend", "Frontend engineering", "development", "UI"],
  ["backend", "Backend engineering", "development", "API"],
  ["data", "Databases & data engineering", "development", "Data"],
  ["testing", "Testing & quality", "development", "Tests"],
  ["ai", "AI-native engineering", "agentic", "Agents"],
  ["architecture", "Architecture & system design", "architecture", "Design"],
  ["cloud", "Cloud & DevOps", "architecture", "Cloud"],
  ["security", "Security", "architecture", "Security"],
  ["genai", "GenAI application development", "genai", "GenAI"],
  ["domain", "Business & domain knowledge", "domain", "Domain"],
] as const;
export type Depths = Record<(typeof competencies)[number][0], number>;
export const profileNote =
  "Illustrative career profile by CodeShift, not a measured skill distribution.";
export const planNote = "CodeShift editorial recommendation, not an empirically optimal schedule.";
export const CAREER_PROFILES: Record<CareerProfile, Depths> = {
  "Student or graduate": {
    cs: 3,
    programming: 3,
    frontend: 2,
    backend: 2,
    data: 2,
    testing: 1,
    architecture: 1,
    cloud: 1,
    security: 1,
    domain: 1,
    ai: 2,
    genai: 1,
  },
  "Junior full-stack": {
    cs: 3,
    programming: 3,
    frontend: 3,
    backend: 3,
    data: 2,
    testing: 2,
    architecture: 1,
    cloud: 2,
    security: 1,
    domain: 2,
    ai: 2,
    genai: 1,
  },
  "Senior backend": {
    cs: 4,
    programming: 5,
    frontend: 2,
    backend: 5,
    data: 4,
    testing: 4,
    architecture: 4,
    cloud: 3,
    security: 3,
    domain: 3,
    ai: 3,
    genai: 2,
  },
  "AI-native engineer": {
    cs: 3,
    programming: 4,
    frontend: 3,
    backend: 4,
    data: 3,
    testing: 4,
    architecture: 3,
    cloud: 3,
    security: 3,
    domain: 3,
    ai: 5,
    genai: 2,
  },
  "AI application engineer": {
    cs: 3,
    programming: 4,
    frontend: 2,
    backend: 4,
    data: 3,
    testing: 4,
    architecture: 3,
    cloud: 3,
    security: 3,
    domain: 3,
    ai: 4,
    genai: 5,
  },
  "Solution architect": {
    cs: 4,
    programming: 3,
    frontend: 2,
    backend: 3,
    data: 4,
    testing: 3,
    architecture: 5,
    cloud: 4,
    security: 4,
    domain: 4,
    ai: 3,
    genai: 3,
  },
  "Technical lead": {
    cs: 4,
    programming: 4,
    frontend: 3,
    backend: 4,
    data: 3,
    testing: 4,
    architecture: 4,
    cloud: 3,
    security: 3,
    domain: 4,
    ai: 4,
    genai: 2,
  },
};

export const STARTING_100_HOUR_PLANS = {
  "Student or fresh graduate": {
    foundations: 35,
    development: 25,
    agentic: 10,
    architecture: 5,
    genai: 5,
    domain: 5,
    project: 15,
  },
  "Junior developer": {
    foundations: 20,
    development: 25,
    agentic: 15,
    architecture: 10,
    genai: 5,
    domain: 5,
    project: 20,
  },
  "Mid-level developer": {
    foundations: 10,
    development: 15,
    agentic: 20,
    architecture: 20,
    genai: 10,
    domain: 10,
    project: 15,
  },
  "Senior engineer": {
    foundations: 5,
    development: 5,
    agentic: 25,
    architecture: 25,
    genai: 10,
    domain: 15,
    project: 15,
  },
  "Technical lead or engineering manager": {
    foundations: 5,
    development: 5,
    agentic: 25,
    architecture: 20,
    genai: 5,
    domain: 20,
    project: 20,
  },
  "Moving toward AI engineering": {
    foundations: 10,
    development: 10,
    agentic: 15,
    architecture: 10,
    genai: 35,
    domain: 5,
    project: 15,
  },
} satisfies Record<string, Plan>;

export type Level = keyof typeof STARTING_100_HOUR_PLANS;
export const levels = Object.keys(STARTING_100_HOUR_PLANS) as Level[];
export const roles = Object.keys(CAREER_PROFILES) as CareerProfile[];
export const startingRole: Record<Level, CareerProfile> = {
  "Student or fresh graduate": "Student or graduate",
  "Junior developer": "Junior full-stack",
  "Mid-level developer": "Junior full-stack",
  "Senior engineer": "Senior backend",
  "Technical lead or engineering manager": "Technical lead",
  "Moving toward AI engineering": "AI-native engineer",
};
type Host = {
  usefulTool: string | null;
  overratedTool: string | null;
  confirmed: boolean;
  plan: Omit<Plan, "domain" | "project">;
  activities: string[];
  proof: string;
  shift: string;
};
export const HOST_INPUTS: Record<"hany" | "ahmed", Host> = {
  hany: {
    usefulTool: null,
    overratedTool: null,
    confirmed: false,
    plan: { foundations: 10, development: 15, agentic: 30, architecture: 15, genai: 30 },
    activities: [
      "Debug SQL performance",
      "Test a React screen",
      "Spec, skill, hook & PR reviews",
      "Record two design decisions",
      "Evaluate a small RAG assistant",
    ],
    proof: "A working assistant with evaluation results.",
    shift: "If queries lag: move 10 h from AI apps to SQL.",
  },
  ahmed: {
    usefulTool: null,
    overratedTool: null,
    confirmed: false,
    plan: { foundations: 30, development: 20, agentic: 10, architecture: 30, genai: 10 },
    activities: [
      "Data, concurrency & networking",
      "Build without AI, then with it",
      "Spec and one agent PR review",
      "Peer-review five designs",
      "LLM API and a simple evaluation",
    ],
    proof: "Five decision records and a feature you can explain line by line.",
    shift: "If reviews stall: move 10 h from design to agent workflows.",
  },
};

export function rankGaps(current: Depths, target: Depths) {
  return competencies
    .map(([id, name, category]) => ({
      id,
      name,
      category,
      gap: target[id] - current[id],
      weight: (target[id] - current[id]) * target[id],
    }))
    .filter((g) => g.gap > 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3);
}

// Largest remainders keep the budget exact, including when one category previously held all 100 hours.
function distribute(weights: Plan, fixed?: Category, hours = 0): Plan {
  const keys = categoryKeys.filter((k) => k !== fixed);
  const total = keys.reduce((n, k) => n + weights[k], 0);
  const next = { ...weights };
  if (fixed) next[fixed] = hours;
  let spare = 100 - hours;
  const shares = keys.map((key) => {
    const exact = (100 - hours) * (total ? weights[key] / total : 1 / keys.length);
    next[key] = Math.floor(exact);
    spare -= next[key];
    return { key, remainder: exact - next[key] };
  });
  for (const { key } of shares.sort((a, b) => b.remainder - a.remainder).slice(0, spare))
    next[key]++;
  return next;
}

export function rebalanceHours(values: Plan, changed: Category, requested: number): Plan {
  if (!Number.isFinite(requested)) throw new RangeError("Enter a finite hour count.");
  return distribute(values, changed, Math.max(0, Math.min(100, Math.round(requested))));
}

export function recommend(level: Level, role: CareerProfile, focus: Category, current?: Depths) {
  const weights = { ...STARTING_100_HOUR_PLANS[level] };
  const target = CAREER_PROFILES[role];
  for (const [key, , category] of competencies) weights[category] += Math.max(0, target[key] - 3);
  for (const gap of rankGaps(current ?? CAREER_PROFILES[startingRole[level]], target))
    weights[gap.category] += gap.weight;
  weights[focus] += 10;
  return distribute(weights);
}

export function milestones(plan: Plan, weekly: number) {
  if (!Number.isInteger(weekly) || weekly < 1 || weekly > 100)
    throw new RangeError("Enter 1–100 whole hours per week.");
  const hours = categoryKeys.flatMap((k) => Array<Category>(plan[k]).fill(k));
  return Array.from({ length: Math.ceil(100 / weekly) }, (_, i) => {
    const slice = hours.slice(i * weekly, (i + 1) * weekly);
    return [...new Set(slice)].map((key) => ({
      key,
      hours: slice.filter((k) => k === key).length,
    }));
  });
}
