import { Draw } from "@/lib/deck-draw";
import { type DeckSlide, type Ink, type Primitive } from "@/lib/deck-model";
import {
  CAREER_PROFILES,
  categories,
  categoryKeys,
  competencies,
  profileNote,
  roles,
  STARTING_100_HOUR_PLANS,
  type Depths,
} from "./ep010-careers";
import { decisions } from "./ep010-exercises";
import { plans } from "./ep010-slides";
import { EP010_EVIDENCE } from "./ep010-evidence";

const inks: Ink[] = ["primary", "teal", "violet", "amber", "rose", "green", "primary"];
const site = "https://codeshift-podcast.lovable.app";
function reveal(d: Draw, step: number, draw: () => void) {
  const start = d.nodes.length;
  draw();
  if (step) for (const node of d.nodes.slice(start)) node.step = Math.max(node.step ?? 0, step);
}
function text(
  d: Draw,
  value: string,
  x: number,
  y: number,
  w: number,
  h: number,
  size = 32,
  color: Ink = "foreground",
  bold = false,
) {
  d.text(value, {
    x: x / 144,
    y: y / 144,
    w: w / 144,
    h: h / 144,
    size: size / 2,
    color,
    bold,
    valign: "middle",
  });
}
function box(d: Draw, x: number, y: number, w: number, h: number, fill: Ink = "panel") {
  d.box(x / 144, y / 144, w / 144, h / 144, { fill, line: null, r: 0.04 });
}
function link(d: Draw, url: string, label: string, x: number, y: number, w: number, h: number) {
  d.link(url.startsWith("/") ? site + url : url, label, x / 144, y / 144, w / 144, h / 144);
}

function drawComb(
  d: Draw,
  values: Depths,
  { x, y, w, h, target }: { x: number; y: number; w: number; h: number; target?: Depths },
) {
  const unit = w / 11;
  const bar = h * (0.12 + values.domain * 0.035);
  box(d, x, y, w, bar / 2, "violet");
  box(d, x, y + bar / 2, w, bar / 2, "teal");
  if (target)
    d.box(x / 144, y / 144, w / 144, (h * (0.12 + target.domain * 0.035)) / 144, {
      fill: null,
      line: "foreground",
      dash: true,
    });
  competencies.forEach(([key, , category, short], i) => {
    if (key === "domain") return;
    const left = x + i * unit + unit * 0.1;
    const depth = (h * 0.66) / 5;
    const color = inks[categoryKeys.indexOf(category)]!;
    if (values[key]) box(d, left, y + bar, unit * 0.8, depth * values[key], color);
    if (target?.[key])
      d.box(left / 144, (y + bar) / 144, (unit * 0.8) / 144, (depth * target[key]) / 144, {
        fill: null,
        line: "foreground",
        dash: true,
        lw: 2,
      });
    if (w > 1000) text(d, short, left, y + h, unit - 8, 48, 28, color, true);
  });
}

function combSlide(d: Draw, s: DeckSlide) {
  if (s.id === "comb-profiles") {
    roles.forEach((role, i) => {
      const x = 60 + (i % 4) * 455,
        y = 295 + Math.floor(i / 4) * 300;
      text(d, role, x, y, 431, 56, 32, "foreground", true);
      drawComb(d, CAREER_PROFILES[role], { x, y: y + 75, w: 405, h: 189 });
    });
    text(
      d,
      "Depth: 0 Not yet to 5 Own.\nBar thickness: domain knowledge.",
      1425,
      650,
      405,
      175,
      30,
      "teal",
      true,
    );
    text(d, profileNote, 60, 885, 1750, 56, 28, "muted");
    return;
  }
  const builder = s.id === "comb-builder";
  text(
    d,
    builder
      ? "Junior full-stack (solid) vs technical lead (dashed)"
      : "Broad engineering knowledge · depth 0–5 · senior backend example",
    60,
    274,
    1740,
    55,
    34,
    "foreground",
    true,
  );
  text(d, "AI literacy and agentic engineering", 60, 345, 750, 48, 30, "violet", true);
  text(
    d,
    "Business understanding and engineering ownership · bar thickness",
    815,
    345,
    1040,
    48,
    30,
    "teal",
    true,
  );
  drawComb(d, CAREER_PROFILES[builder ? "Junior full-stack" : "Senior backend"], {
    x: 65,
    y: 410,
    w: 1790,
    h: 324,
    ...(builder ? { target: CAREER_PROFILES["Technical lead"] } : {}),
  });
  if (builder)
    text(d, `Focus first: ${s.entries[1]!.body}`, 60, 797, 1790, 80, 32, "foreground", true);
  else
    categoryKeys
      .slice(0, 5)
      .forEach((k, i) => text(d, categories[k], 60 + i * 360, 795, 335, 85, 32, inks[i], true));
  text(d, profileNote, 60, 885, 1750, 56, 28, "muted");
}

function timeline(d: Draw, s: DeckSlide) {
  const events = EP010_EVIDENCE.filter((e) => e.onAir);
  events.forEach((event, i) =>
    reveal(d, i, () => {
      const x = 60 + Math.floor(i / 5) * 912,
        y = 284 + (i % 5) * 142;
      box(d, x, y + 5, 6, 128, "teal");
      text(d, event.date, x + 20, y, 125, 34, 27, "teal", true);
      text(d, event.headline + " ↗", x + 155, y, 710, 34, 27, "foreground", true);
      text(d, `${event.label} · ${event.fact}`, x + 155, y + 36, 710, 51, 22);
      text(d, `CodeShift interpretation · ${event.meaning}`, x + 155, y + 88, 710, 44, 21, "teal");
      link(d, event.source, s.entries[i]!.title, x, y, 867, 136);
    }),
  );
}

function capsule(d: Draw, s: DeckSlide) {
  ["What we said", "What happened", "CodeShift's recommendation"].forEach((label, i) =>
    text(d, label, 60 + i * 605, 270, 590, 55, 32, "teal", true),
  );
  s.entries.forEach((entry, i) =>
    reveal(d, i, () => {
      const y = [341, 487, 737][i]!;
      const h = i === 1 ? 228 : 129;
      box(d, 55, y, 1810, h, i === 1 ? "panel2" : "panel");
      const [said, event, advice] = entry.body.split(" → ");
      if (i === 1) {
        box(d, 68, y + 24, 300, 173, "panel");
        text(d, "P01 + P02", 84, y + 42, 268, 44, 27, "teal", true);
        text(d, "MERGED", 84, y + 87, 268, 35, 22, "muted", true);
        text(d, "6 → 5", 84, y + 120, 268, 66, 46, "primary", true);
        link(d, "/episodes/ep002/slides?slide=packages", "EP002 packages", 68, y + 24, 300, 173);
      }
      const x = i === 1 ? 393 : 76;
      text(d, entry.title, x, y + 6, 645 - x, i === 1 ? 78 : 47, 29, "primary", true);
      text(d, said!, x, y + (i === 1 ? 84 : 52), 645 - x, h - (i === 1 ? 90 : 58), 29);
      text(d, event!, 670, y + 5, 560, h - 10, 31);
      text(d, advice!, 1270, y + 5, 564, h - 10, 32, "teal", true);
    }),
  );
}

function hostPlans(d: Draw, s: DeckSlide) {
  text(
    d,
    "100 h each · .NET backend · 3 years · Copilot daily · 4 h/week",
    60,
    265,
    1600,
    45,
    29,
    "muted",
  );
  categoryKeys
    .slice(0, 5)
    .forEach((k, i) => text(d, categories[k], 60, 393 + i * 68, 455, 62, 29, inks[i], true));
  plans.forEach((plan, i) =>
    reveal(d, i, () => {
      const x = 535 + i * 670;
      text(d, `${plan.title} · ${plan.label}`, x, 321, 650, 56, 32, "foreground", true);
      Object.values(plan.plan).forEach((hours, j) => {
        const y = 393 + j * 68;
        box(d, x, y + 8, hours * 4, 7, inks[j]);
        text(d, `${hours} h`, x, y + 16, 105, 48, 29, inks[j], true);
        text(d, plan.activities[j]!, x + 112, y + 12, 527, 51, 28);
      });
      text(d, plan.proof, x, 737, 638, 84, 29, "foreground", true);
      reveal(d, 2, () => text(d, plan.shift, x, 825, 630, 75, 28, "teal"));
    }),
  );
  reveal(d, 1, () => {
    const entry = s.entries[2]!;
    text(d, entry.title + " ↗", 60, 740, 440, 90, 30, "teal", true);
    link(d, entry.url!, entry.title, 60, 740, 440, 90);
  });
}

function table(d: Draw) {
  const labels = ["Foundations", "Software", "Agentic", "Design", "AI apps", "Domain", "Project"];
  labels.forEach((label, i) => text(d, label, 616 + i * 177, 293, 174, 55, 28, inks[i], true));
  Object.entries(STARTING_100_HOUR_PLANS).forEach(([level, plan], row) => {
    const y = 365 + row * 86;
    if (row % 2 === 0) box(d, 55, y, 1800, 83);
    text(d, level, 70, y, 522, 78, 29, "foreground", true);
    categoryKeys.forEach((k, i) => {
      const x = 620 + i * 177;
      text(d, `${plan[k]} h`, x, y, 165, 60, 30);
      box(d, x, y + 60, plan[k] * 4, 7, inks[i]);
    });
  });
}

function poll(d: Draw, s: DeckSlide) {
  const [question, ...clues] = s.subtitle!.split("\n");
  text(d, question!, 60, 280, 1125, 65, 36, "teal", true);
  clues.forEach((clue, i) =>
    text(d, clue, 60, 352 + i * 53, 1125, clues.length === 1 ? 96 : 50, 30),
  );
  s.entries.forEach(({ title }, i) => {
    const y = (clues.length === 1 ? 466 : 530) + i * 77;
    box(d, 60, y, 1125, 66);
    text(d, title, 88, y, 1080, 65, 32, "foreground", true);
  });
  if (s.takeaway) text(d, s.takeaway, 60, 850, 1120, 54, 26, "muted");
  const url = `${site}/vote/ep010/${s.pollId}`;
  text(d, `Vote: ${url}`, 60, 918, 1120, 48, 26, "teal", true);
  link(d, url, "Vote", 60, 918, 1120, 48);
}

function body(d: Draw, s: DeckSlide) {
  if (s.id === "timeline-2026") return timeline(d, s);
  if (s.id === "time-capsule") return capsule(d, s);
  if (s.id === "host-plans") return hostPlans(d, s);
  if (s.id === "next-100-hours") return table(d);
  if (s.id === "career-decisions") {
    decisions.forEach(({ title, options }, i) => {
      const x = 60 + i * 608;
      text(d, title, x, 279, 575, 100, 35, inks[i], true);
      options.forEach(([choice, gain, cost], j) => {
        const y = 390 + j * 169;
        text(d, choice, x, y, 565, 68, 30, "foreground", true);
        text(d, `+ ${gain}\n− ${cost}`, x, y + 68, 575, 96, 28, "muted");
      });
    });
    return;
  }
  if (s.id === "value-chain" || s.id === "defend-solution") {
    const defend = s.id === "defend-solution";
    if (defend) text(d, s.subtitle!, 60, 270, 1750, 81, 33, "teal", true);
    s.entries.forEach((entry, i) =>
      reveal(d, defend ? i + 1 : i, () => {
        const y = (defend ? 366 : 277) + i * 86;
        const ink = inks[i]!;
        if (i)
          d.line(
            [
              [0.61, (y - 16) / 144],
              [0.61, (y + 15) / 144],
            ],
            { color: ink },
          );
        box(d, 60, y + 15, 56, 51, ink);
        text(d, String(i + 1), 78, y + 14, 35, 49, 30, "background", true);
        text(d, entry.title, 145, y, 446, 78, 34, ink, true);
        text(d, entry.body, 612, y, 1240, 78, 32);
      }),
    );
    return;
  }
  if (s.id === "agent-stack" || s.id === "nine-episodes") {
    s.entries.forEach(({ title, body, url }, i) => {
      const x = 60 + (i % 3) * 612,
        y = 285 + Math.floor(i / 3) * 202;
      box(d, x, y + 14, 7, 151, inks[i % 3]);
      text(d, `${i + 1} / ${title}${url ? " ↗" : ""}`, x + 31, y, 530, 58, 35, inks[i % 3], true);
      text(d, body, x + 31, y + 64, 520, 110, 31);
      if (i % 3 < 2)
        d.line([
          [(x + 527) / 144, (y + 30) / 144],
          [(x + 594) / 144, (y + 30) / 144],
        ]);
      if (url) link(d, url, title, x, y, 540, 160);
    });
    return;
  }
  const stepSlides = ["hired-to-do", "software-factory", "guess-answers"];
  const rows = s.entries.length <= 3;
  const cols = s.entries.length === 4 ? 2 : 3;
  if (s.subtitle) text(d, s.subtitle, 60, 268, 1740, 53, 30, "muted");
  s.entries.forEach(({ title, body, url }, i) =>
    reveal(d, s.id === "guess-answers" ? i + 1 : stepSlides.includes(s.id) ? i : 0, () => {
      const start = s.subtitle ? 345 : 285;
      const h = (885 - start) / (rows ? s.entries.length : Math.ceil(s.entries.length / cols));
      const y = start + (rows ? i : Math.floor(i / cols)) * h;
      const w = 1810 / cols,
        x = 60 + (i % cols) * w;
      const color = inks[i % 5];
      if (rows) {
        box(d, 60, y, 1780, 2, "border");
        text(d, title + (url ? " ↗" : ""), 65, y + 5, 665, h - 16, 36, color, true);
        text(d, body, 770, y + 5, 1060, h - 16, 36);
        if (url) link(d, url, title, 65, y + 5, 665, h - 16);
      } else {
        box(d, x, y, w - 22, h - 22);
        text(d, title, x + 28, y + 9, w - 74, h * 0.37, 34, color, true);
        text(d, body, x + 28, y + h * 0.4, w - 74, h * 0.6 - 37, 32);
      }
    }),
  );
}

export function ep010PresentationNodes(s: DeckSlide): Primitive[] {
  if (s.id === "cover") {
    const d = new Draw();
    text(
      d,
      "10th Episode Special — The Evolution of Software Engineering in 2026 & Getting Ready for 2027",
      60,
      826,
      1040,
      30,
      22,
      "muted",
    );
    text(d, "Saturday 2 January 2027, 7:00 PM Cairo, 60 minutes.", 60, 856, 1040, 29, 24);
    text(d, "Hosts: Hany Saad & Ahmed Mamdoh. No guest.", 60, 886, 1040, 29, 24);
    text(
      d,
      "Previous episode: EP009, The Code Is Done. Are We Ready to Go Live?",
      60,
      916,
      1040,
      29,
      23,
      "muted",
    );
    return [...s.nodes, ...d.nodes];
  }
  if (s.layout !== "canvas") return s.nodes;
  const d = new Draw();
  if (s.pollId) poll(d, s);
  else if (s.id.startsWith("comb-")) combSlide(d, s);
  else {
    body(d, s);
    const last = Math.max(0, ...d.nodes.map((n) => n.step ?? 0));
    if (s.takeaway)
      reveal(d, last, () => text(d, s.takeaway!, 60, 911, 1780, 69, 30, "teal", true));
  }
  return [...s.nodes, ...d.nodes];
}
