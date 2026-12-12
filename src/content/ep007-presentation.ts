import { Draw } from "@/lib/deck-draw";
import { wrapText, type DeckSlide, type Primitive } from "@/lib/deck-model";
import { REVIEW_RISKS, REVIEW_STEPS } from "./ep007-review-playbook";

const L = 0.4;
const W = 12.53;
const B = 6.68;
const COLORS = ["teal", "primary", "green", "amber", "violet", "rose"] as const;

function bodyTop(slide: DeckSlide) {
  const lines = wrapText(slide.title, 1808, 56, "title").length;
  return (190 + lines * 56 * 1.3 + 30) / 144;
}

function cardGrid(
  d: Draw,
  slide: DeckSlide,
  {
    columns = 2,
    start = bodyTop(slide),
    bottom = B,
    rows,
    titleSize = 17,
    bodySize = 15,
  }: {
    columns?: number;
    start?: number;
    bottom?: number;
    rows?: number;
    titleSize?: number;
    bodySize?: number;
  } = {},
) {
  const count = slide.entries.length;
  const rowCount = rows ?? Math.ceil(count / columns);
  const gap = 0.16;
  const width = (W - gap * (columns - 1)) / columns;
  const height = (bottom - start - gap * (rowCount - 1)) / rowCount;

  slide.entries.forEach((entry, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = L + column * (width + gap);
    const y = start + row * (height + gap);
    const color = COLORS[index % COLORS.length] ?? "teal";
    d.box(x, y, width, height, { fill: "panel", line: "border" });
    d.box(x, y, 0.07, height, { fill: color, line: null, r: 0 });
    const titleTop = y + 0.12;
    const titleHeight = d.text(entry.title, {
      x: x + 0.2,
      y: titleTop,
      w: width - 0.38,
      h: Math.min(0.52, height * 0.35),
      size: titleSize,
      bold: true,
      color,
    });
    if (entry.body) {
      const bodyTop = Math.max(0.45, titleTop - y + titleHeight + 0.08);
      d.text(entry.body, {
        x: x + 0.2,
        y: y + bodyTop,
        w: width - 0.38,
        h: Math.max(0.18, height - bodyTop - 0.1),
        size: bodySize,
        color: "muted",
      });
    }
    if (entry.url) d.link(entry.url, entry.title, x, y, width, height);
  });
}

function pollSlide(d: Draw, slide: DeckSlide) {
  const top = bodyTop(slide);
  const leftWidth = 8.1;
  let y = top;
  d.text("LIVE AUDIENCE POLL · SCAN TO VOTE", {
    x: L,
    y,
    w: leftWidth,
    h: 0.28,
    size: 12,
    mono: true,
    color: "teal",
  });
  y += 0.42;
  y += d.text(slide.subtitle ?? "", {
    x: L,
    y,
    w: leftWidth,
    h: 0.75,
    size: 20,
    bold: true,
  });
  y += 0.16;
  const gap = 0.12;
  const optionHeight = Math.min(
    0.75,
    (B - y - gap * (slide.entries.length - 1)) / slide.entries.length,
  );
  slide.entries.forEach((entry, index) => {
    const yy = y + index * (optionHeight + gap);
    d.box(L, yy, leftWidth, optionHeight, { fill: "panel", line: "border" });
    d.box(L, yy, 0.07, optionHeight, { fill: "teal", line: null, r: 0 });
    d.text(entry.title, {
      x: L + 0.2,
      y: yy + 0.08,
      w: leftWidth - 0.4,
      h: entry.body ? 0.34 : optionHeight - 0.12,
      size: 16,
      bold: true,
      valign: entry.body ? "top" : "middle",
    });
    if (entry.body)
      d.text(entry.body, {
        x: L + 0.2,
        y: yy + 0.42,
        w: leftWidth - 0.4,
        h: optionHeight - 0.48,
        size: 14,
        color: "muted",
      });
  });

  const url = `https://codeshift-podcast.lovable.app/vote/ep007/${slide.pollId}`;
  d.box(8.82, top, 3.95, B - top, { fill: "panel", line: "teal", lw: 1.5 });
  d.text("VOTE ON YOUR PHONE", {
    x: 9.08,
    y: top + 0.28,
    w: 3.42,
    h: 0.3,
    size: 12,
    mono: true,
    color: "teal",
  });
  d.text("The live slide adds the QR code, current counts and host controls here.", {
    x: 9.08,
    y: top + 0.82,
    w: 3.38,
    h: 1.18,
    size: 17,
    color: "muted",
  });
  d.text(`/vote/ep007/${slide.pollId}`, {
    x: 9.08,
    y: top + 2.2,
    w: 3.38,
    h: 0.72,
    size: 16,
    mono: true,
    color: "teal",
  });
  d.link(url, `Vote: ${slide.title}`, 8.82, top, 3.95, B - top);
}

function opening(d: Draw, slide: DeckSlide) {
  const top = bodyTop(slide) + 0.15;
  d.box(0.55, top, 6.2, 3.45, { fill: "panel", line: "teal", lw: 1.5 });
  d.text("A HUMAN DECISION", {
    x: 0.9,
    y: top + 0.4,
    w: 5.5,
    h: 0.28,
    size: 12,
    mono: true,
    color: "teal",
  });
  d.text("Would you approve?", {
    x: 0.9,
    y: top + 1.05,
    w: 5.5,
    h: 0.72,
    size: 27,
    bold: true,
  });
  d.text("Code you have not read?", {
    x: 0.9,
    y: top + 1.95,
    w: 5.5,
    h: 0.72,
    size: 25,
    bold: true,
    color: "teal",
  });
  d.box(7.25, top, 5.55, 3.45, { fill: "panel", line: "border" });
  d.text("PULL REQUEST · AI AUTHOR", {
    x: 7.6,
    y: top + 0.28,
    w: 4.85,
    h: 0.3,
    size: 12,
    mono: true,
    color: "muted",
  });
  d.text("feat: reconcile customer balances", {
    x: 7.6,
    y: top + 0.82,
    w: 4.85,
    h: 0.55,
    size: 18,
    bold: true,
  });
  d.text("+ 38 files    ~1,240 lines", {
    x: 7.6,
    y: top + 1.48,
    w: 4.85,
    h: 0.42,
    size: 16,
    mono: true,
    color: "muted",
  });
  d.box(7.6, top + 2.16, 2.0, 0.48, { fill: "green", line: null });
  d.text("CHECKS GREEN", {
    x: 7.73,
    y: top + 2.26,
    w: 1.75,
    h: 0.25,
    size: 12,
    mono: true,
    color: "background",
  });
  d.text("Awaiting your approval", {
    x: 7.6,
    y: top + 2.8,
    w: 4.85,
    h: 0.35,
    size: 15,
    color: "amber",
  });
  d.line(
    [
      [6.9, top + 1.72],
      [7.2, top + 1.72],
    ],
    { color: "teal" },
  );
  d.text("SIMULATED PULL REQUEST", {
    x: 0.55,
    y: top + 3.7,
    w: 5,
    h: 0.25,
    size: 11,
    mono: true,
    color: "muted",
  });
  d.text("HANY SAAD · AHMED MAMDOH     THINK BEYOND THE CODE", {
    x: 0.55,
    y: top + 4.05,
    w: 12.0,
    h: 0.3,
    size: 12,
    mono: true,
    color: "muted",
  });
}

function originalPost(d: Draw, slide: DeckSlide) {
  const top = bodyTop(slide) + 0.08;
  const x = L;
  const width = W;
  const height = 4.35;
  d.box(x, top, width, height, { fill: "panel", line: "border" });
  d.box(x, top, 0.08, height, { fill: "primary", line: null, r: 0 });

  d.text("ROBERT C. MARTIN  ·  @unclebobmartin", {
    x: x + 0.3,
    y: top + 0.22,
    w: width - 0.6,
    h: 0.34,
    size: 18,
    bold: true,
    color: "teal",
  });
  d.text(slide.entries[0]!.body, {
    x: x + 0.3,
    y: top + 0.72,
    w: width - 0.6,
    h: 1.05,
    size: 19,
  });
  d.text(slide.entries[1]!.body, {
    x: x + 0.3,
    y: top + 1.67,
    w: width - 0.6,
    h: 0.85,
    size: 19,
  });
  d.text(slide.entries[2]!.body, {
    x: x + 0.3,
    y: top + 2.54,
    w: width - 0.6,
    h: 0.9,
    size: 19,
  });
  d.text(slide.entries[3]!.body, {
    x: x + 0.3,
    y: top + 3.42,
    w: width - 0.6,
    h: 0.35,
    size: 18,
    bold: true,
    color: "amber",
  });
  d.text("ORIGINAL POST · X · APRIL 14, 2026", {
    x: x + 0.3,
    y: top + 3.94,
    w: width - 0.6,
    h: 0.3,
    size: 18,
    mono: true,
    color: "muted",
  });
  d.link(
    "https://x.com/unclebobmartin/status/2044114698451476492",
    "Original Robert C. Martin post on X",
    x,
    top,
    width,
    height,
  );
}

function productivity(d: Draw, slide: DeckSlide) {
  const top = bodyTop(slide);
  const panelWidth = 6.05;
  slide.entries.slice(0, 2).forEach((entry, index) => {
    const x = L + index * 6.43;
    const accent = index === 0 ? "muted" : "primary";
    d.box(x, top, panelWidth, 2.8, { fill: "panel", line: accent, lw: 1.5 });
    d.text(entry.title, {
      x: x + 0.25,
      y: top + 0.2,
      w: panelWidth - 0.5,
      h: 0.38,
      size: 17,
      bold: true,
      color: accent,
    });
    const parts = entry.body.split(" · ");
    parts.forEach((value, i) => {
      const rowY = top + 0.85 + i * 0.56;
      d.text(value, { x: x + 0.25, y: rowY, w: panelWidth - 0.5, h: 0.38, size: 17 });
    });
  });
  const queueY = top + 2.85;
  d.text("REVIEW CAPACITY STAYS FIXED", {
    x: L,
    y: queueY,
    w: 5.8,
    h: 0.26,
    size: 12,
    mono: true,
    color: "teal",
  });
  for (let i = 0; i < 7; i++)
    d.box(0.45 + i * 0.7, queueY + 0.55, 0.55, 0.48, {
      fill: i > 3 ? "amber" : "panel2",
      line: i > 3 ? "amber" : "border",
    });
  d.text("PR QUEUE", { x: 5.6, y: queueY + 0.64, w: 1.6, h: 0.28, size: 14, color: "amber" });
  slide.entries.slice(2).forEach((entry, index) => {
    const x = 7.55 + (index % 2) * 2.7;
    const y = queueY + Math.floor(index / 2) * 0.78;
    d.text(entry.title, { x, y, w: 2.45, h: 0.3, size: 14, bold: true, color: "teal" });
    d.text(entry.body, { x, y: y + 0.34, w: 2.45, h: 0.38, size: 12, color: "muted" });
  });
}

function modernization(d: Draw, slide: DeckSlide) {
  const top = bodyTop(slide) + 0.1;
  const stages = [
    { title: "LEGACY", body: "C / C++ behavior" },
    { title: "SPECIFY", body: "Observable contracts" },
    { title: "MODERNIZE", body: "Incremental change" },
    { title: "COMPARE", body: "Differential tests" },
    { title: "SPECIALIST", body: "Critical-path review" },
  ];
  stages.forEach((stage, index) => {
    const x = L + index * 2.53;
    d.box(x, top, 2.25, 1.3, { fill: "panel", line: index === 3 ? "amber" : "teal" });
    d.text(`${String(index + 1).padStart(2, "0")} · ${stage.title}`, {
      x: x + 0.12,
      y: top + 0.2,
      w: 2.0,
      h: 0.3,
      size: 12,
      bold: true,
      color: index === 3 ? "amber" : "teal",
    });
    d.text(stage.body, { x: x + 0.12, y: top + 0.62, w: 2.0, h: 0.48, size: 14, color: "muted" });
    if (index < stages.length - 1)
      d.line(
        [
          [x + 2.28, top + 0.66],
          [x + 2.48, top + 0.66],
        ],
        { color: "teal" },
      );
  });
  cardGrid(d, slide, {
    start: top + 1.45,
    bottom: 6.65,
    columns: 2,
    rows: 3,
    titleSize: 15,
    bodySize: 13,
  });
}

function dependency(d: Draw, slide: DeckSlide) {
  const top = bodyTop(slide) + 0.05;
  const layers = [
    { title: "PRESENTATION", body: "Web · CLI · API", x: 0.65, color: "primary" as const },
    { title: "APPLICATION", body: "Use cases · interfaces", x: 4.75, color: "teal" as const },
    { title: "DOMAIN", body: "Rules · entities", x: 8.85, color: "green" as const },
  ];
  layers.forEach((layer, i) => {
    d.box(layer.x, top, 3.4, 1.2, { fill: "panel", line: layer.color, lw: 1.5 });
    d.text(layer.title, {
      x: layer.x + 0.18,
      y: top + 0.2,
      w: 3.0,
      h: 0.32,
      size: 15,
      bold: true,
      color: layer.color,
    });
    d.text(layer.body, {
      x: layer.x + 0.18,
      y: top + 0.65,
      w: 3.0,
      h: 0.3,
      size: 14,
      color: "muted",
    });
    if (i < 2)
      d.line(
        [
          [layer.x + 3.45, top + 0.6],
          [layer.x + 4.0, top + 0.6],
        ],
        { color: "teal" },
      );
  });
  d.box(3.55, top + 1.8, 4.25, 0.9, { fill: "panel2", line: "violet" });
  d.text("INFRASTRUCTURE · IMPLEMENTS INNER INTERFACES", {
    x: 3.75,
    y: top + 2.08,
    w: 3.85,
    h: 0.32,
    size: 14,
    bold: true,
    color: "violet",
  });
  d.line(
    [
      [5.65, top + 1.75],
      [5.65, top + 1.3],
    ],
    { color: "violet" },
  );
  d.box(8.75, top + 1.8, 3.45, 0.9, { fill: "panel", line: "rose" });
  d.text("✕ DOMAIN → DATABASE CLIENT", {
    x: 8.95,
    y: top + 2.08,
    w: 3.05,
    h: 0.32,
    size: 13,
    bold: true,
    color: "rose",
  });
  cardGrid(d, slide, {
    start: top + 2.82,
    bottom: 6.65,
    columns: 3,
    rows: 1,
    titleSize: 13,
    bodySize: 12,
  });
  d.link(
    "https://www.archunit.org/userguide/html/000_Index.html",
    "ArchUnit guide",
    0.45,
    6.68,
    2.5,
    0.22,
  );
  d.link("https://github.com/TNG/ArchUnitNET", "ArchUnitNET", 3.15, 6.68, 2.5, 0.22);
  d.link("https://github.com/BenMorris/NetArchTest", "NetArchTest", 5.85, 6.68, 2.5, 0.22);
}

function mutation(d: Draw, slide: DeckSlide) {
  const top = bodyTop(slide);
  const examples = [
    { label: "ORIGINAL", code: "amount >= 500", color: "teal" as const },
    { label: "MUTANT", code: "amount > 500", color: "rose" as const },
  ];
  examples.forEach((example, index) => {
    const x = L + index * 6.4;
    d.box(x, top, 6.0, 1.45, { fill: "panel", line: example.color });
    d.text(example.label, {
      x: x + 0.2,
      y: top + 0.18,
      w: 5.6,
      h: 0.28,
      size: 12,
      mono: true,
      color: example.color,
    });
    d.text(example.code, {
      x: x + 0.2,
      y: top + 0.72,
      w: 5.6,
      h: 0.42,
      size: 20,
      mono: true,
      bold: true,
    });
  });
  d.text("TEST INPUTS", {
    x: L,
    y: top + 1.82,
    w: 3.0,
    h: 0.3,
    size: 12,
    mono: true,
    color: "teal",
  });
  [400, 600].forEach((amount, index) => {
    const x = 3.0 + index * 2.0;
    d.box(x, top + 1.75, 1.45, 0.68, { fill: "panel2", line: "border" });
    d.text(`EGP ${amount}`, {
      x,
      y: top + 1.94,
      w: 1.45,
      h: 0.28,
      size: 15,
      bold: true,
      align: "center",
    });
  });
  d.text("Both versions pass → the boundary was never exercised.", {
    x: 7.35,
    y: top + 1.94,
    w: 5.1,
    h: 0.35,
    size: 15,
    color: "amber",
  });
  cardGrid(d, slide, {
    start: top + 2.65,
    bottom: 6.65,
    columns: 3,
    rows: 1,
    titleSize: 14,
    bodySize: 12,
  });
  d.link("https://stryker-mutator.io/docs/", "Stryker", 10.1, 6.68, 2.5, 0.22);
  d.link("https://github.com/stryker-mutator/stryker-net", "Stryker.NET", 7.4, 6.68, 2.5, 0.22);
  d.link("https://github.com/stryker-mutator/stryker-js", "StrykerJS", 4.7, 6.68, 2.5, 0.22);
}

function challengeCode(d: Draw, slide: DeckSlide) {
  const top = bodyTop(slide) + 0.05;
  d.text("BUSINESS RULE", {
    x: L,
    y: top + 0.04,
    w: 1.9,
    h: 0.32,
    size: 12,
    mono: true,
    color: "teal",
  });
  d.text("Free shipping on orders of EGP 500 or more.", {
    x: 2.25,
    y: top + 0.04,
    w: 10.1,
    h: 0.38,
    size: 15,
    bold: true,
  });
  const panelTop = top + 0.58;
  d.box(L, panelTop, 7.2, 2.35, { fill: "panel", line: "border" });
  d.text("ILLUSTRATIVE C# · BEFORE DISCOUNT", {
    x: L + 0.25,
    y: panelTop + 0.2,
    w: 6.6,
    h: 0.3,
    size: 12,
    mono: true,
    color: "teal",
  });
  d.text("if (order.Subtotal >= 500m)\n    return Shipping.Free;\n\nreturn Shipping.Standard;", {
    x: L + 0.28,
    y: panelTop + 0.65,
    w: 6.5,
    h: 1.55,
    size: 18,
    mono: true,
  });
  d.box(7.9, panelTop, 4.85, 2.35, { fill: "panel", line: "amber" });
  d.text("TESTS IN THE SIMULATED PR", {
    x: 8.2,
    y: panelTop + 0.2,
    w: 4.2,
    h: 0.3,
    size: 12,
    mono: true,
    color: "amber",
  });
  d.text("Subtotal 400 → standard\nSubtotal 600 → free", {
    x: 8.2,
    y: panelTop + 0.78,
    w: 4.2,
    h: 0.9,
    size: 17,
    mono: true,
  });
  d.text(slide.entries[3]!.body, {
    x: L,
    y: top + 3.08,
    w: W,
    h: 0.5,
    size: 19,
    bold: true,
    color: "amber",
  });
}

function reveal(d: Draw, slide: DeckSlide) {
  const top = bodyTop(slide);
  const boxes = [
    {
      x: 0.55,
      title: "POLICY · AFTER DISCOUNT",
      value: "EGP 550 − EGP 75 = EGP 475",
      color: "amber" as const,
    },
    {
      x: 6.95,
      title: "ACTUAL · BEFORE DISCOUNT",
      value: "EGP 550 ≥ EGP 500 → FREE",
      color: "rose" as const,
    },
  ];
  boxes.forEach((item) => {
    d.box(item.x, top, 5.85, 1.15, { fill: "panel", line: item.color, lw: 1.5 });
    d.text(item.title, {
      x: item.x + 0.2,
      y: top + 0.15,
      w: 5.4,
      h: 0.25,
      size: 12,
      mono: true,
      color: item.color,
    });
    d.text(item.value, { x: item.x + 0.2, y: top + 0.57, w: 5.4, h: 0.38, size: 17, bold: true });
  });
  d.text("CORRECTED ACCEPTANCE TESTS · FINAL TOTAL", {
    x: L,
    y: top + 1.52,
    w: W,
    h: 0.28,
    size: 12,
    mono: true,
    color: "teal",
  });
  [499, 500, 501].forEach((amount, index) => {
    const x = 1.35 + index * 3.9;
    const free = amount >= 500;
    d.box(x, top + 2.0, 3.3, 0.88, {
      fill: free ? "panel2" : "panel",
      line: free ? "green" : "amber",
    });
    d.text(`EGP ${amount}`, {
      x,
      y: top + 2.14,
      w: 3.3,
      h: 0.28,
      size: 17,
      bold: true,
      align: "center",
    });
    d.text(free ? "FREE SHIPPING" : "CHARGE SHIPPING", {
      x,
      y: top + 2.5,
      w: 3.3,
      h: 0.24,
      size: 11,
      mono: true,
      color: free ? "green" : "amber",
      align: "center",
    });
  });
  d.text(
    "Tests repeated the assumption; metrics cannot infer an unstated rule. Independent reviewers lacked the missing business context.",
    {
      x: L,
      y: top + 3.48,
      w: W,
      h: 0.64,
      size: 15,
      color: "muted",
    },
  );
}

function playbookOverview(d: Draw, slide: DeckSlide) {
  const top = bodyTop(slide) + 0.1;
  const gap = 0.16;
  const width = (W - gap) / 2;
  const cardHeight = 1.38;
  slide.entries.slice(0, 4).forEach((entry, index) => {
    const x = L + (index % 2) * (width + gap);
    const y = top + Math.floor(index / 2) * (cardHeight + gap);
    const automated = index > 1;
    const color = automated ? "primary" : "teal";
    d.box(x, y, width, cardHeight, { fill: "panel", line: color });
    d.text(entry.title, {
      x: x + 0.2,
      y: y + 0.14,
      w: width - 0.4,
      h: 0.32,
      size: 18,
      bold: true,
      color,
    });
    d.text(automated ? "AUTOMATED" : "AI + HUMAN REVIEW", {
      x: x + 0.2,
      y: y + 0.54,
      w: width - 0.4,
      h: 0.28,
      size: 18,
      bold: true,
      color: "muted",
    });
    d.text(entry.body, {
      x: x + 0.2,
      y: y + 0.88,
      w: width - 0.4,
      h: 0.42,
      size: 18,
      color: "foreground",
    });
  });

  const human = slide.entries[4]!;
  const humanY = top + (cardHeight + gap) * 2;
  d.box(L, humanY, W, 1.45, { fill: "panel2", line: "teal", lw: 1.5 });
  d.text(human.title, {
    x: L + 0.2,
    y: humanY + 0.14,
    w: 5.2,
    h: 0.34,
    size: 22,
    bold: true,
    color: "teal",
  });
  d.text(human.body, {
    x: L + 0.2,
    y: humanY + 0.58,
    w: 8.4,
    h: 0.72,
    size: 18,
    color: "foreground",
  });
  d.text("DEFEND THE DECISION.\nOWN THE OUTCOME.", {
    x: 9.2,
    y: humanY + 0.46,
    w: 3.4,
    h: 0.72,
    size: 20,
    bold: true,
    color: "teal",
    align: "center",
  });
}

function steps(d: Draw, slide: DeckSlide) {
  const top = bodyTop(slide) + 0.02;
  const gap = 0.14;
  const columns = 2;
  const width = (W - gap) / 2;
  const height = (B - top - gap * 2) / 3;
  slide.entries.forEach((entry, index) => {
    const x = L + (index % 2) * (width + gap);
    const y = top + Math.floor(index / 2) * (height + gap);
    const n = Number(entry.title.slice(0, 2));
    d.box(x, y, width, height, { fill: "panel", line: "border" });
    d.box(x, y, 0.07, height, { fill: n <= 5 ? "primary" : "teal", line: null, r: 0 });
    d.text(entry.title, {
      x: x + 0.2,
      y: y + 0.08,
      w: width - 0.42,
      h: 0.36,
      size: 15,
      bold: true,
      color: "teal",
    });
    d.text(entry.body, {
      x: x + 0.2,
      y: y + 0.5,
      w: width - 0.42,
      h: height - 0.56,
      size: 11,
      color: "muted",
    });
  });
}

function riskMatrix(d: Draw, slide: DeckSlide) {
  const top = bodyTop(slide) + 0.05;
  slide.entries.forEach((entry, index) => {
    const x = L + (index % 2) * 6.35;
    const y = top + Math.floor(index / 2) * 2.05;
    const color = REVIEW_RISKS[index]!.color;
    d.box(x, y, 6.05, 1.8, { fill: "panel", line: color, lw: index > 1 ? 1.5 : 1 });
    d.text(entry.title, { x: x + 0.22, y: y + 0.16, w: 5.6, h: 0.35, size: 18, bold: true, color });
    d.text(entry.body, { x: x + 0.22, y: y + 0.62, w: 5.6, h: 1.0, size: 14, color: "muted" });
  });
}

function checklist(d: Draw, slide: DeckSlide) {
  const top = bodyTop(slide);
  const rows = 5;
  const gap = 0.12;
  const height = (B - top - gap * (rows - 1)) / rows;
  slide.entries.forEach((entry, index) => {
    const x = L + (index < rows ? 0 : 6.35);
    const row = index % rows;
    const y = top + row * (height + gap);
    d.box(x, y, 6.05, height, { fill: "panel", line: index % 2 ? "border" : "teal" });
    d.box(x + 0.17, y + 0.17, 0.33, 0.33, { fill: "panel2", line: "teal" });
    d.text(entry.title, {
      x: x + 0.65,
      y: y + 0.12,
      w: 5.18,
      h: height - 0.18,
      size: 13,
      bold: true,
      valign: "middle",
    });
  });
}

function codeReviewLinks(d: Draw) {
  d.link(
    "https://code.claude.com/docs/en/code-review",
    "Claude Code review",
    0.45,
    6.68,
    2.5,
    0.22,
  );
  d.link(
    "https://code.claude.com/docs/en/agent-sdk/subagents",
    "Claude subagents",
    3.15,
    6.68,
    2.5,
    0.22,
  );
  d.link(
    "https://developers.openai.com/codex/guides/code-review",
    "Codex review",
    5.85,
    6.68,
    2.5,
    0.22,
  );
  d.link(
    "https://docs.github.com/en/copilot/how-tos/use-copilot-agents/use-code-review",
    "Copilot review",
    8.55,
    6.68,
    2.5,
    0.22,
  );
}

export function ep007PresentationNodes(slide: DeckSlide): Primitive[] {
  if (slide.id === "cover" || slide.layout !== "canvas") return slide.nodes;
  const d = new Draw();

  if (slide.id === "opening-question") opening(d, slide);
  else if (slide.id === "uncle-bob") originalPost(d, slide);
  else if (slide.pollId) pollSlide(d, slide);
  else if (slide.id === "productivity-paradox") productivity(d, slide);
  else if (slide.id === "modernization") modernization(d, slide);
  else if (slide.id === "mutation-testing") mutation(d, slide);
  else if (slide.id === "dependency-structure") dependency(d, slide);
  else if (slide.id === "pr-requirement") challengeCode(d, slide);
  else if (slide.id === "challenge-reveal") reveal(d, slide);
  else if (slide.id === "playbook-workflow") playbookOverview(d, slide);
  else if (slide.id.startsWith("playbook-steps-")) steps(d, slide);
  else if (slide.id === "risk-matrix") riskMatrix(d, slide);
  else if (slide.id === "next-pull-request") checklist(d, slide);
  else cardGrid(d, slide);

  if (slide.id === "independent-review") codeReviewLinks(d);
  if (slide.id === "coverage")
    d.link(
      "https://testing.googleblog.com/2020/08/code-coverage-best-practices.html",
      "Google coverage guide",
      9.8,
      6.68,
      2.8,
      0.22,
    );
  if (slide.id === "cyclomatic-complexity") {
    d.link(
      "https://docs.sonarsource.com/sonarqube-server/user-guide/code-metrics/metrics-definition/",
      "Sonar metric definitions",
      0.45,
      6.68,
      2.8,
      0.22,
    );
    d.link(
      "https://learn.microsoft.com/en-us/visualstudio/code-quality/code-metrics-cyclomatic-complexity?view=vs-2022",
      "Cyclomatic complexity",
      3.45,
      6.68,
      2.8,
      0.22,
    );
  }
  if (slide.id === "quality-signals") {
    d.link(
      "https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/overview",
      "Roslyn analyzers",
      0.45,
      6.68,
      2.8,
      0.22,
    );
    d.link(
      "https://docs.github.com/en/code-security/concepts/code-scanning/codeql/codeql-code-scanning",
      "CodeQL",
      3.45,
      6.68,
      2.8,
      0.22,
    );
  }
  return [...slide.nodes, ...d.nodes];
}
