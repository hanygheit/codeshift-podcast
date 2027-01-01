import { useMemo, useRef, useState } from "react";
import { z } from "zod";
import type { DeckSlide } from "@/lib/deck-model";
import {
  CAREER_PROFILES,
  COMPETENCY_DEPTH,
  categories,
  categoryKeys,
  competencies,
  levels,
  milestones,
  planNote,
  profileNote,
  rankGaps,
  rebalanceHours,
  recommend,
  roles,
  startingRole,
  type CareerProfile,
  type Category,
  type Depths,
  type Level,
  type Plan,
} from "@/content/ep010-careers";
import { architecture, decisions, defence, scenarios } from "@/content/ep010-exercises";
import {
  activities,
  planMarkdown,
  profileText,
  resourcePath,
  searchEpisodes,
  slidePath,
  useSaved,
} from "./tools";
import "./lab.css";

type LabId = NonNullable<DeckSlide["labId"]>;
const validLevel = z.custom<Level>((v) => levels.some((l) => l === v));
const validRole = z.custom<CareerProfile>((v) => roles.some((r) => r === v));
const validCategory = z.custom<Category>((v) => categoryKeys.some((k) => k === v));
const depthMap = z.record(z.string(), z.number().int().min(0).max(5));
const depths = z.custom<Depths>((v) => {
  const parsed = depthMap.safeParse(v);
  return parsed.success && competencies.every(([key]) => Object.hasOwn(parsed.data, key));
});
const hourMap = z.record(z.string(), z.number().int().min(0).max(100));
const allocation = z.custom<Plan>((v) => {
  const parsed = hourMap.safeParse(v);
  return parsed.success && categoryKeys.reduce((sum, key) => sum + parsed.data[key]!, 0) === 100;
});
const combSchema = z.object({ level: validLevel, role: validRole, current: depths });
const defaultComb: z.infer<typeof combSchema> = {
  level: "Junior developer",
  role: "Technical lead",
  current: CAREER_PROFILES["Junior full-stack"],
};
const useComb = () => useSaved("comb", combSchema, defaultComb);

function Select<T extends string>({
  label,
  items,
  value,
  change,
  names,
}: {
  label: string;
  items: readonly T[];
  value: T;
  change: (v: T) => void;
  names?: Record<T, string>;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => change(items[e.currentTarget.selectedIndex]!)}>
        {items.map((v) => (
          <option key={v} value={v}>
            {names?.[v] ?? v}
          </option>
        ))}
      </select>
    </label>
  );
}
function Reset({ reset, error }: { reset: () => void; error: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button onClick={reset}>Reset</button>
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
function Exports({ text, svg }: { text: string; svg?: React.RefObject<SVGSVGElement | null> }) {
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied.");
    } catch {
      setMessage("Clipboard unavailable. Select and copy the text below.");
    }
  }
  function download() {
    try {
      let content = text;
      if (svg) {
        if (!svg.current) throw new Error("Chart unavailable");
        const clone = svg.current.cloneNode(true) as SVGSVGElement;
        clone.querySelectorAll("[fill],[stroke]").forEach((el) => {
          for (const attr of ["fill", "stroke"]) {
            const token = el.getAttribute(attr)?.match(/^var\((--deck-[a-z]+)\)$/)?.[1];
            if (token)
              el.setAttribute(attr, getComputedStyle(svg.current!).getPropertyValue(token).trim());
          }
        });
        content = new XMLSerializer().serializeToString(clone);
      }
      const url = URL.createObjectURL(
        new Blob([content], { type: svg ? "image/svg+xml" : "text/markdown;charset=utf-8" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = svg ? "codeshift-comb.svg" : "codeshift-100-hours.md";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("");
    } catch {
      setMessage("Download unavailable. Use Copy instead.");
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button onClick={copy}>Copy {svg ? "profile" : "plan"}</button>
      <button onClick={download}>Download {svg ? "SVG" : "Markdown"}</button>
      <span role="status">{message}</span>
      {message.startsWith("Clipboard") && (
        <textarea
          aria-label="Export text"
          readOnly
          value={text}
          onFocus={(e) => e.target.select()}
        />
      )}
    </div>
  );
}

function Comb() {
  const { value, save, ...state } = useComb();
  const { level, role, current } = value;
  const target = CAREER_PROFILES[role];
  const gaps = rankGaps(current, target);
  const svg = useRef<SVGSVGElement>(null);
  const summary = profileText(level, role, current);
  const bar = 38 + current.domain * 6;
  return (
    <>
      <div className="lab-fields">
        <Select
          label="Career level"
          items={levels}
          value={level}
          change={(level) =>
            save({ ...value, level, current: CAREER_PROFILES[startingRole[level]] })
          }
        />
        <Select
          label="Target role"
          items={roles}
          value={role}
          change={(role) => save({ ...value, role })}
        />
        <Reset {...state} />
      </div>
      <p>
        {profileNote} Changing level loads a starting example. Replace it with your own evidence.
      </p>
      <div className="lab-columns">
        <div>
          <svg
            className="hidden w-full sm:block"
            ref={svg}
            viewBox="0 0 880 380"
            role="img"
            aria-label="Current depth in solid bars and target depth in dashed outlines"
          >
            <title>{summary}</title>
            <rect width="880" height="380" fill="var(--deck-background)" />
            <g fontFamily="sans-serif" fontSize="20" fill="var(--deck-foreground)">
              <text x="12" y="28">
                Current (solid) / {role} (dashed) · 0–5
              </text>
              <rect x="12" y="44" width="855" height="25" fill="var(--deck-violet)" />
              <rect x="12" y="69" width="855" height={bar - 25} fill="var(--deck-teal)" />
              <rect
                x="12"
                y="44"
                width="855"
                height={38 + target.domain * 6}
                fill="none"
                stroke="var(--deck-foreground)"
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              {competencies.slice(0, -1).map(([k, name, group, short], i) => {
                const x = 50 + i * 78;
                const ink = ["primary", "teal", "violet", "amber", "rose"][
                  categoryKeys.indexOf(group)
                ];
                return (
                  <g key={k} textAnchor="middle">
                    <title>
                      {name}: {current[k]} / {target[k]}
                    </title>
                    <rect
                      x={x - 27}
                      y={44 + bar}
                      width="54"
                      height={current[k] * 33}
                      fill={`var(--deck-${ink})`}
                    />
                    <rect
                      x={x - 30}
                      y={44 + bar}
                      width="60"
                      height={target[k] * 33}
                      stroke="var(--deck-foreground)"
                      strokeWidth="3"
                      strokeDasharray="6 4"
                      fill="none"
                    />
                    <text x={x} y="305" fontSize="18">
                      {short}
                    </text>
                    <text x={x} y="332">
                      {current[k]}/{target[k]}
                    </text>
                  </g>
                );
              })}
              <text x="12" y="365">
                AI literacy + agentic engineering · Domain and ownership: {current.domain}/
                {target.domain}
              </text>
            </g>
          </svg>
          <dl className="grid grid-cols-2 gap-2 sm:hidden">
            {competencies.slice(0, -1).map(([key, name]) => (
              <div className="rounded border border-border bg-panel p-2" key={key}>
                <dt className="font-semibold">{name}</dt>
                <dd>
                  Current {current[key]}/5 · {role} target {target[key]}/5
                </dd>
              </div>
            ))}
            <div className="col-span-2 rounded border border-border bg-panel p-2">
              Domain knowledge · current {current.domain}/5 · {role} target {target.domain}/5
            </div>
          </dl>
          <h3>Learning focus · (target − current) × target</h3>
          <ol aria-live="polite">
            {gaps.length ? (
              gaps.map((g, i) => (
                <li key={g.id}>
                  <strong>
                    {i + 1}. {g.name} (+{g.gap})
                  </strong>{" "}
                  · {activities[g.category][0]}
                </li>
              ))
            ) : (
              <li>
                No positive gaps. Validate your scores by explaining a real project without AI.
              </li>
            )}
          </ol>
          <Exports text={summary} svg={svg} />
        </div>
        <div>
          <h3>Depth without AI · not years of experience</h3>
          {competencies.map(([k, label]) => (
            <label key={k} className="lab-row">
              {label}
              <select
                value={current[k]}
                onChange={(e) =>
                  save({ ...value, current: { ...current, [k]: Number(e.target.value) } })
                }
              >
                {COMPETENCY_DEPTH.map((name, i) => (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </div>
    </>
  );
}

const planSchema = z.object({
  level: validLevel,
  role: validRole,
  focus: validCategory,
  weekly: z.number().int().min(1).max(100),
  current: depths.optional(),
  plan: allocation,
});
const initialPlan: z.infer<typeof planSchema> = {
  level: "Mid-level developer",
  role: "Senior backend",
  focus: "architecture",
  weekly: 4,
  plan: recommend("Mid-level developer", "Senior backend", "architecture"),
};
function Planner() {
  const { value, save, ...state } = useSaved("planner", planSchema, initialPlan);
  const { level, role, focus, weekly, plan, current } = value;
  const comb = useComb();
  const [invalid, setInvalid] = useState(false);
  function adjust(change: Partial<typeof value>) {
    const next = { ...value, ...change };
    save({ ...next, plan: recommend(next.level, next.role, next.focus, next.current) });
  }
  const gaps = rankGaps(current ?? CAREER_PROFILES[startingRole[level]], CAREER_PROFILES[role]);
  const weeks = milestones(plan, weekly);
  const deliverable = `Build a cancellation and refund feature for a ${role} portfolio. ${activities[focus][0]} Show a decision record, an independent failure test and a recorded walkthrough.`;
  const md = planMarkdown(level, role, focus, weekly, plan, deliverable);
  return (
    <>
      <div className="lab-fields">
        <Select
          label="Career level"
          items={levels}
          value={level}
          change={(level) => adjust({ level, current: undefined })}
        />
        <Select
          label="Target role"
          items={roles}
          value={role}
          change={(role) => adjust({ role })}
        />
        <Select
          label="Preferred specialization"
          items={categoryKeys}
          names={categories}
          value={focus}
          change={(focus) => adjust({ focus })}
        />
        <label>
          Hours per week
          <input
            type="number"
            min="1"
            max="100"
            value={invalid ? "" : weekly}
            onChange={(e) => {
              const hours = e.target.valueAsNumber;
              const ok = Number.isInteger(hours) && hours >= 1 && hours <= 100;
              setInvalid(!ok);
              if (ok) save({ ...value, weekly: hours });
            }}
          />
        </label>
      </div>
      {invalid && (
        <p role="alert">Enter 1–100 whole hours. The last valid schedule is still shown.</p>
      )}
      <div className="lab-fields">
        <button onClick={() => adjust(comb.value)}>Import Comb Builder</button>
        <Reset
          reset={() => {
            state.reset();
            setInvalid(false);
          }}
          error={state.error || comb.error}
        />
        <span>
          {current ? "Imported" : "Example"} gaps:{" "}
          {gaps.map((g) => g.name).join(" · ") || "No positive gaps"}
        </span>
      </div>
      <p>
        {planNote} Changing a goal recalculates the plan. Adjusting hours redistributes the
        remainder.
      </p>
      <div className="lab-columns">
        <div>
          <h3>100 hours · {weeks.length} weeks</h3>
          {categoryKeys.map((key, i) => (
            <label className="lab-row" key={key}>
              <span>
                {categories[key]} · {plan[key]} h
                <span
                  className="block h-2 rounded"
                  style={{
                    width: `${plan[key]}%`,
                    background: `var(--deck-${["primary", "teal", "violet", "amber", "rose", "green", "primary"][i]})`,
                  }}
                />
              </span>
              <input
                type="range"
                aria-label={categories[key]}
                min="0"
                max="100"
                value={plan[key]}
                onChange={(e) =>
                  save({ ...value, plan: rebalanceHours(plan, key, e.target.valueAsNumber) })
                }
              />
            </label>
          ))}
          <p>
            <strong>Deliverable & proof</strong> · {deliverable}
          </p>
          <Exports text={md} />
        </div>
        <div>
          <h3>Practice & free resources</h3>
          {categoryKeys
            .filter((k) => plan[k])
            .map((k) => (
              <p key={k}>
                {activities[k][0]}{" "}
                <a href={resourcePath(k)} target="_blank" rel="noreferrer">
                  {activities[k][1]} ↗
                </a>
              </p>
            ))}
          <details>
            <summary>Weekly milestones · {weeks.length} weeks</summary>
            {weeks.map((week, i) => (
              <p key={i}>
                <strong>Week {i + 1}</strong> ·{" "}
                {week.map(({ key, hours }) => `${categories[key]} ${hours} h`).join(", ")}
              </p>
            ))}
          </details>
        </div>
      </div>
    </>
  );
}

function Ask() {
  const { value, save, ...state } = useSaved(
    "ask",
    z.object({ query: z.string().max(300), stage: z.number().int().min(0).max(5) }),
    { query: "", stage: 0 },
  );
  const { prepared, results } = useMemo(() => searchEpisodes(value.query), [value.query]);
  return (
    <>
      <p>
        Planned project · Keyword search runs locally over EP001–EP009. Your query is saved in this
        browser until you reset it; no question is sent elsewhere.
      </p>
      <label>
        Ask CodeShift
        <input
          type="search"
          maxLength={300}
          placeholder="Search episode passages and resources"
          value={value.query}
          onChange={(e) => save({ ...value, query: e.target.value })}
        />
      </label>
      <div className="lab-fields">
        {scenarios.map((s) => (
          <button key={s.question} onClick={() => save({ ...value, query: s.question })}>
            {s.question}
          </button>
        ))}
        <Reset {...state} />
      </div>
      <div className="lab-columns">
        <div>
          {prepared && (
            <section className="lab-callout">
              <h3>Demonstration mode: prepared answer, no live AI</h3>
              <p>{prepared.answer}</p>
              {prepared.episode && prepared.slide && (
                <a
                  href={slidePath(prepared.episode, prepared.slide)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {prepared.episode.toUpperCase()} · {prepared.slide} ↗
                </a>
              )}
            </section>
          )}
          <h3>Matching passages</h3>
          {value.query.trim() && !results.length && (
            <p role="status">No matching passages. Try another keyword.</p>
          )}
          {results.map((r) => (
            <p key={r.url}>
              <a href={r.url} target="_blank" rel="noreferrer">
                {r.episode.toUpperCase()} · {r.title} ↗
              </a>
              <br />
              {r.passage}
            </p>
          ))}
        </div>
        <div>
          <h3>Illustrative architecture, not running here</h3>
          {architecture.map(([title, detail], i) => (
            <div key={title} className="lab-row">
              <button aria-pressed={value.stage === i} onClick={() => save({ ...value, stage: i })}>
                {i + 1}. {title}
              </button>
              <span>{detail}</span>
            </div>
          ))}
          <p className="lab-callout">
            Step {value.stage + 1} · {architecture[value.stage]![1]}
          </p>
        </div>
      </div>
    </>
  );
}

function Decisions() {
  const { value, save, ...state } = useSaved(
    "decisions",
    z.array(z.number().int().min(-1).max(2)).length(3),
    [-1, -1, -1],
  );
  return (
    <>
      <Reset {...state} />
      <p>CodeShift's interpretation · Choose a trade-off. No option is universally right.</p>
      {decisions.map(({ title, options }, i) => (
        <section key={title}>
          <h3>{title}</h3>
          <div className="lab-fields">
            {options.map(([option], j) => (
              <button
                key={option}
                aria-pressed={value[i] === j}
                onClick={() => save(value.map((v, k) => (k === i ? j : v)))}
              >
                <strong>{option}</strong>
              </button>
            ))}
          </div>
          {options.map(
            ([option, gain, cost], j) =>
              value[i] === j && (
                <p className="lab-callout" role="status" key={option}>
                  <strong>Gain:</strong> {gain} · <strong>Cost:</strong> {cost}
                </p>
              ),
          )}
        </section>
      ))}
    </>
  );
}
function Defend() {
  const { value, save, ...state } = useSaved(
    "defence",
    z.number().int().min(0).max(defence.length),
    0,
  );
  return (
    <>
      <h3>Cancel order and refund · illustrative agent-built endpoint</h3>
      <p>It compiles. The happy path passes. What is still missing?</p>
      <div className="lab-fields">
        <button disabled={value === defence.length} onClick={() => save(value + 1)}>
          Reveal next · {value}/{defence.length}
        </button>
        <Reset {...state} />
      </div>
      <ol aria-live="polite">
        {defence.slice(0, value).map(({ title, body }) => (
          <li key={title}>
            <strong>{title}</strong> · {body}
          </li>
        ))}
      </ol>
    </>
  );
}
const labs = {
  "comb-builder": ["Comb Builder", Comb],
  "next-100-hours": ["100-Hour Planner", Planner],
  "ask-codeshift": ["Ask CodeShift", Ask],
  "career-decisions": ["Career decisions", Decisions],
  "defend-solution": ["Defend the solution", Defend],
} as const;

export default function Lab({ id, reading }: { id: LabId; reading: boolean }) {
  const [name, Tool] = labs[id];
  const [open, setOpen] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    launcher.current?.focus();
  };
  return (
    <div
      data-lab={id}
      className={reading ? "ep-lab my-5" : "ep-lab"}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          close();
        }
      }}
    >
      {!reading && (
        <button
          ref={launcher}
          className="lab-open"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          Open {name}
        </button>
      )}
      {(reading || open) && (
        <section
          aria-label={name}
          className={reading ? "lab-content" : "lab-content absolute inset-0 z-10 overflow-auto"}
        >
          <div className="lab-title">
            <h2>{name}</h2>
            {!reading && (
              <button autoFocus onClick={close}>
                Close lab
              </button>
            )}
          </div>
          <Tool />
        </section>
      )}
    </div>
  );
}
