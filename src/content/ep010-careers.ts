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

export const CAREER_PROFILES: Record<CareerProfile, Record<string, number>> = {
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

export const STARTING_100_HOUR_PLANS: Record<string, Record<string, number>> = {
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
};

export const HOST_INPUTS = {
  hany: {
    usefulTool: null as string | null,
    overratedTool: null as string | null,
    confirmed: false,
    plan: { foundations: 10, development: 15, agentic: 30, architecture: 15, genai: 30 },
  },
  ahmed: {
    usefulTool: null as string | null,
    overratedTool: null as string | null,
    confirmed: false,
    plan: { foundations: 30, development: 20, agentic: 10, architecture: 30, genai: 10 },
  },
};

export function rebalanceHours(
  values: Record<string, number>,
  changed: string,
  requested: number,
): Record<string, number> {
  const keys = Object.keys(values);
  const next = { ...values };
  next[changed] = Math.max(0, Math.round(requested));
  const total = Object.values(next).reduce((sum, value) => sum + value, 0);
  if (total <= 100) return next;
  const fixed = next[changed] ?? 0;
  const others = keys.filter((key) => key !== changed);
  let remaining = 100 - fixed;
  others.forEach((key, index) => {
    if (index === others.length - 1) next[key] = remaining;
    else {
      const share = Math.floor(((next[key] ?? 0) / (total - fixed)) * remaining);
      next[key] = share;
      remaining -= share;
    }
  });
  return next;
}
