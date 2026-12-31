import { Draw } from "@/lib/deck-draw";
import {
  wrapText,
  type DeckEntry,
  type DeckSlide,
  type Ink,
  type Primitive,
} from "@/lib/deck-model";
import { EP010_EVIDENCE } from "./ep010-evidence";

const L = 0.5;
const W = 12.33;
const B = 6.72;

function top(slide: DeckSlide) {
  const lines = wrapText(slide.title, 1808, 56, "title").length;
  return (190 + lines * 56 * 1.3 + 32) / 144;
}

function takeaway(d: Draw, text: string | undefined, y = 6.12, h = 0.6) {
  if (!text) return;
  d.box(L, y, W, h, { fill: "panel2", line: "border" });
  d.text(text, {
    x: L + 0.22,
    y,
    w: W - 0.44,
    h,
    size: 14.5,
    bold: true,
    color: "teal",
    valign: "middle",
  });
}

function cards(d: Draw, entries: DeckEntry[], cols = 3, y = 1.75, h = 3.9) {
  const gap = 0.13;
  const w = (W - gap * (cols - 1)) / cols;
  entries.forEach((entry, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const yy = y + row * (h + gap);
    d.box(L + col * (w + gap), yy, w, h, { fill: "panel", line: "border" });
    d.text(entry.title.toUpperCase(), {
      x: L + col * (w + gap) + 0.18,
      y: yy + 0.16,
      w: w - 0.36,
      h: 0.38,
      size: 10.5,
      mono: true,
      color: "teal",
      nowrap: true,
    });
    d.text(entry.body, {
      x: L + col * (w + gap) + 0.18,
      y: yy + 0.65,
      w: w - 0.36,
      h: h - 0.82,
      size: 15,
    });
  });
}

function generic(d: Draw, slide: DeckSlide) {
  const y = top(slide);
  const count = slide.entries.length;
  if (count <= 3) cards(d, slide.entries, count, y, 4.1);
  else if (count <= 6) cards(d, slide.entries, 3, y, count > 3 ? 1.75 : 3.7);
  else cards(d, slide.entries, 3, y, 1.32);
  takeaway(d, slide.takeaway);
}

function timeline(d: Draw, slide: DeckSlide) {
  const y = top(slide);
  const stops = EP010_EVIDENCE;
  const gap = 0.08;
  const cols = 5;
  const w = (W - gap * (cols - 1)) / cols;
  const h = 1.32;
  const high = new Set(["February", "May", "July", "November", "December"]);
  stops.forEach((item, i) => {
    const month = item.date.split(" ")[1] ?? item.date;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const yy = y + row * (h + gap);
    d.box(L + col * (w + gap), yy, w, h, {
      fill: high.has(month) ? "teal" : "panel",
      ft: high.has(month) ? 82 : 0,
      line: high.has(month) ? "teal" : "border",
    });
    d.text(item.date, {
      x: L + col * (w + gap) + 0.12,
      y: yy + 0.12,
      w: w - 0.24,
      size: 9.5,
      mono: true,
      color: high.has(month) ? "teal" : "muted",
    });
    d.text(item.headline, {
      x: L + col * (w + gap) + 0.12,
      y: yy + 0.42,
      w: w - 0.24,
      h: 0.54,
      size: 12.5,
      bold: true,
    });
    d.text(item.fact, {
      x: L + col * (w + gap) + 0.12,
      y: yy + 1.02,
      w: w - 0.24,
      h: 0.66,
      size: 10.5,
      color: "muted",
    });
  });
  takeaway(d, slide.takeaway, 6.05, 0.67);
}

function comb(d: Draw, slide: DeckSlide) {
  const y = top(slide);
  const groups: { label: string; color: Ink; teeth: string[] }[] = [
    {
      label: "Engineering Foundations",
      color: "primary",
      teeth: ["Computer science", "Programming & debugging"],
    },
    {
      label: "Software Development",
      color: "teal",
      teeth: ["Frontend", "Backend", "Databases", "Testing"],
    },
    { label: "Agentic Coding", color: "violet", teeth: ["AI-native engineering"] },
    {
      label: "System Design & Architecture",
      color: "amber",
      teeth: ["Architecture", "Cloud & DevOps", "Security"],
    },
    { label: "AI Application Development", color: "rose", teeth: ["GenAI applications"] },
  ];
  d.box(0.9, y + 2.5, 11.53, 0.42, { fill: "primary", ft: 70, line: "primary", r: 0.12 });
  d.text("AI literacy + agentic engineering", {
    x: 1.04,
    y: y + 2.09,
    w: 5.3,
    size: 10.5,
    mono: true,
    color: "violet",
  });
  d.text("Business understanding + engineering ownership", {
    x: 6.6,
    y: y + 2.09,
    w: 5.7,
    size: 10.5,
    mono: true,
    align: "right",
    color: "amber",
  });
  let x = 1.12;
  const toothCount = 11;
  const gap = 0.17;
  const toothW = (11.08 - gap * (toothCount - 1)) / toothCount;
  const teeth = groups.flatMap((group) => group.teeth.map((tooth) => ({ tooth, group })));
  teeth.forEach(({ tooth, group }, i) => {
    d.box(x, y + 2.92, toothW, 1.72 - (i % 3) * 0.12, {
      fill: group.color,
      ft: 84,
      line: group.color,
      r: 0.08,
    });
    d.text(tooth, {
      x: x - 0.12,
      y: y + 4.74,
      w: toothW + 0.24,
      h: 0.58,
      size: 9.5,
      bold: true,
      align: "center",
    });
    x += toothW + gap;
  });
  groups.forEach((group, i) => {
    d.text(group.label, {
      x: 0.7 + i * 2.48,
      y: y + 4.95,
      w: 2.28,
      h: 0.35,
      size: 9.5,
      mono: true,
      color: group.color,
      align: "center",
    });
  });
  takeaway(d, slide.takeaway, 6.02, 0.7);
}

function agentStack(d: Draw, slide: DeckSlide) {
  const y = top(slide);
  const labels = [
    ["Prompt", "teal"],
    ["Context", "primary"],
    ["Specification", "amber"],
    ["Skill", "violet"],
    ["Hook", "rose"],
    ["Tools / MCP", "teal"],
    ["Harness", "primary"],
    ["Agents", "violet"],
    ["Validation", "green"],
  ] as const;
  labels.forEach(([label, ink], i) => {
    const x = L + (i % 3) * 4.05;
    const yy = y + Math.floor(i / 3) * 1.16;
    d.box(x, yy, 3.75, 0.86, { fill: ink, ft: 88, line: ink });
    d.text(label, {
      x: x + 0.16,
      y: yy,
      w: 3.43,
      h: 0.86,
      size: 14.5,
      bold: true,
      align: "center",
      valign: "middle",
      color: ink,
    });
  });
  d.box(L, y + 3.5, W, 1.28, { fill: "panel", line: "border" });
  d.text("Example · add a customers table column", {
    x: L + 0.24,
    y: y + 3.66,
    w: 4.1,
    h: 0.35,
    size: 13.5,
    bold: true,
    color: "teal",
  });
  d.text("Context: schema + who uses it", { x: 4.9, y: y + 3.58, w: 2.3, h: 0.72, size: 11.5 });
  d.text("Skill: team migration style", { x: 7.25, y: y + 3.58, w: 2.3, h: 0.72, size: 11.5 });
  d.text("MCP: database / Jira · Hook: applied migrations stay blocked", {
    x: 9.55,
    y: y + 3.58,
    w: 3.0,
    h: 0.72,
    size: 11.5,
  });
  takeaway(d, slide.takeaway, 6.02, 0.7);
}

function valueChain(d: Draw, slide: DeckSlide) {
  const y = top(slide);
  const stages = slide.entries;
  const w = (W - 0.12 * (stages.length - 1)) / stages.length;
  stages.forEach((entry, i) => {
    const x = L + i * (w + 0.12);
    d.box(x, y + 0.2, w, 3.75, {
      fill: i === 3 ? "teal" : "panel",
      ft: i === 3 ? 86 : 0,
      line: i === 3 ? "teal" : "border",
    });
    d.text(String(i + 1).padStart(2, "0"), {
      x: x + 0.12,
      y: y + 0.38,
      w: w - 0.24,
      size: 9.5,
      mono: true,
      color: i === 3 ? "teal" : "muted",
    });
    d.text(entry.title, { x: x + 0.12, y: y + 0.75, w: w - 0.24, h: 0.58, size: 12.5, bold: true });
    d.text(entry.body, {
      x: x + 0.12,
      y: y + 1.48,
      w: w - 0.24,
      h: 2.15,
      size: 11.5,
      color: "muted",
    });
  });
  takeaway(d, slide.takeaway, 6.02, 0.7);
}

function softwareFactory(d: Draw, slide: DeckSlide) {
  const y = top(slide);
  cards(d, slide.entries, 3, y, 3.75);
  d.box(L + 0.35, y + 4.03, W - 0.7, 1.25, { fill: "panel2", line: "border" });
  d.text("Anthropic playbook", {
    x: L + 0.58,
    y: y + 4.18,
    w: 2.4,
    size: 11.5,
    mono: true,
    color: "violet",
  });
  d.text(
    "Code is no longer the bottleneck. The loop keeps running. Human judgement stays above it.",
    { x: 3.65, y: y + 4.13, w: 4.3, h: 0.86, size: 12.5, bold: true },
  );
  d.text("StrongDM", { x: 8.25, y: y + 4.18, w: 1.4, size: 11.5, mono: true, color: "rose" });
  d.text("Code must not be written or reviewed by humans.", {
    x: 9.55,
    y: y + 4.13,
    w: 2.75,
    h: 0.86,
    size: 12.5,
    bold: true,
  });
  takeaway(d, slide.takeaway, 6.02, 0.7);
}

function timeCapsule(d: Draw, slide: DeckSlide) {
  const y = top(slide);
  const labels = ["WHAT WE SAID", "WHAT HAPPENED", "WHAT WE RECOMMEND NOW"];
  labels.forEach((label, i) =>
    d.text(label, {
      x: L + i * 4.12,
      y,
      w: 3.92,
      size: 10.5,
      mono: true,
      color: i === 2 ? "teal" : "muted",
      nowrap: true,
    }),
  );
  slide.entries.forEach((entry, i) => {
    const yy = y + 0.55 + i * 1.35;
    d.box(L, yy, W, 1.12, { fill: "panel", line: "border" });
    d.text(entry.title, {
      x: L + 0.18,
      y: yy + 0.12,
      w: 2.9,
      h: 0.88,
      size: 12.5,
      bold: true,
      color: i === 1 ? "amber" : "teal",
    });
    d.text(entry.body.split("→")[0] ?? entry.body, {
      x: 3.55,
      y: yy + 0.12,
      w: 3.75,
      h: 0.88,
      size: 12,
    });
    d.text(entry.body.includes("→") ? (entry.body.split("→")[1] ?? "") : entry.body, {
      x: 7.55,
      y: yy + 0.12,
      w: 4.95,
      h: 0.88,
      size: 12.5,
      bold: true,
    });
  });
  takeaway(d, slide.takeaway, 6.02, 0.7);
}

function poll(d: Draw, slide: DeckSlide) {
  const y = top(slide);
  const panel = 8.25;
  d.text(slide.subtitle ?? "LIVE POLL", {
    x: L,
    y,
    w: panel - L - 0.2,
    h: 0.85,
    size: 18,
    bold: true,
  });
  if (slide.id === "guess-the-job-title") {
    d.text(
      "1 · Embed closely with customer teams  ·  2 · Contribute directly in the code  ·  3 · Make trade-offs",
      {
        x: L,
        y: y + 0.85,
        w: panel - L - 0.2,
        h: 0.55,
        size: 11.5,
        mono: true,
        color: "teal",
      },
    );
  } else {
    d.text(".NET backend · 3 years · Copilot daily · 4 hours/week · 25 weeks · 100 hours", {
      x: L,
      y: y + 0.85,
      w: panel - L - 0.2,
      h: 0.55,
      size: 11.5,
      mono: true,
      color: "teal",
    });
  }
  const h = slide.entries.length <= 4 ? 0.72 : 0.52;
  slide.entries.forEach((entry, i) => {
    const yy = y + 1.55 + i * (h + (slide.entries.length <= 4 ? 0.08 : 0.06));
    d.box(L, yy, panel - L - 0.2, h, { fill: "panel", line: "border" });
    d.text(entry.title, {
      x: L + 0.22,
      y: yy,
      w: panel - L - 0.64,
      h,
      size: 13.5,
      bold: true,
      valign: "middle",
    });
  });
  const url = `https://codeshift-podcast.lovable.app/vote/ep010/${slide.pollId}`;
  d.text(`Vote: codeshift-podcast.lovable.app/vote/ep010/${slide.pollId}`, {
    x: L,
    y: y + 4.7,
    w: 7.7,
    h: 0.42,
    size: 10.5,
    mono: true,
    color: "teal",
  });
  d.link(url, `Vote: ${slide.title}`, L, y + 4.7, 7.7, 0.42);
  d.box(L, 6.02, 7.7, 0.55, { fill: "panel2", line: "border" });
  d.text(slide.takeaway ?? "", {
    x: L + 0.2,
    y: 6.02,
    w: 7.3,
    h: 0.55,
    size: 13.5,
    bold: true,
    color: "teal",
    valign: "middle",
  });
}

export function ep010PresentationNodes(slide: DeckSlide): Primitive[] {
  if (slide.pollId) {
    const d = new Draw();
    poll(d, slide);
    return [...slide.nodes, ...d.nodes];
  }
  const d = new Draw();
  if (slide.id === "timeline-2026") timeline(d, slide);
  else if (
    slide.id === "comb-engineer" ||
    slide.id === "comb-profiles" ||
    slide.id === "comb-builder"
  )
    comb(d, slide);
  else if (slide.id === "agent-stack") agentStack(d, slide);
  else if (slide.id === "value-chain") valueChain(d, slide);
  else if (slide.id === "software-factory") softwareFactory(d, slide);
  else if (slide.id === "time-capsule") timeCapsule(d, slide);
  else generic(d, slide);
  return [...slide.nodes, ...d.nodes];
}
