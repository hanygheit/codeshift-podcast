import { Draw } from "@/lib/deck-draw";
import { wrapText, type DeckSlide, type Primitive } from "@/lib/deck-model";
import {
  ARCHITECTURE,
  DECISIONS,
  LETTERS,
  optionLabel,
  voteUrl,
  type DesignDecision,
} from "./ep006-design-review";

// Inches on the 13.333 × 7.5 in slide (144 px per inch): content spans x 0.39–12.94, ends at y 6.7.
const L = 0.39;
const W = 12.55;
const B = 6.7;
/** Left edge of the browser-only poll panel (65.5% of the slide), with a small margin. */
const PANEL = 8.75;
const POLL_WIDTH = PANEL - 0.3 - L;

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

/** Top of the body, below the canvas title (56 px, wrapped across the full width). */
function top(slide: DeckSlide) {
  const lines = wrapText(slide.title, 1808, 56, "title").length;
  return (190 + lines * 56 * 1.3 + 32) / 144;
}

function decision(slide: DeckSlide): DesignDecision | undefined {
  const key = slide.id.replace(/^(roads|road)-/, "");
  return DECISIONS.find((item) => item.key === key);
}

/**
 * Poll slides: question and options on the left two thirds. In the browser the live poll panel
 * (QR, live counts, host controls) covers the right third; the PDF shows the vote link there.
 */
function poll(d: Draw, slide: DeckSlide, pollId: string) {
  const parts = (slide.subtitle ?? "").split("\n");
  const question = parts.pop() ?? "";
  const context = parts.join(" ");
  let y = top(slide);
  d.text("LIVE POLL · SCAN THE QR CODE TO VOTE", {
    x: L,
    y,
    w: POLL_WIDTH,
    h: 0.25,
    size: 11,
    mono: true,
    color: "teal",
  });
  y += 0.4;
  if (context) {
    y += d.text(context, { x: L, y, w: POLL_WIDTH, h: 0.75, size: 13, color: "muted" }) + 0.12;
  }
  y += d.text(question, { x: L, y, w: POLL_WIDTH, h: 1.05, size: 19, bold: true }) + 0.2;
  const n = slide.entries.length;
  const detailed = slide.entries.some((entry) => entry.body);
  const gap = 0.1;
  const h = Math.min(detailed ? 1.05 : 0.62, (B - y - gap * (n - 1)) / n);
  slide.entries.forEach((entry, i) => {
    const yy = y + i * (h + gap);
    d.box(L, yy, POLL_WIDTH, h, { fill: "panel", line: "border" });
    d.box(L, yy, 0.07, h, { fill: "teal", line: null, r: 0 });
    if (detailed) {
      d.text(entry.title, {
        x: L + 0.25,
        y: yy + 0.1,
        w: POLL_WIDTH - 0.4,
        h: 0.34,
        size: 15,
        bold: true,
      });
      d.text(entry.body, {
        x: L + 0.25,
        y: yy + 0.5,
        w: POLL_WIDTH - 0.4,
        h: h - 0.58,
        size: 12.5,
        color: "muted",
      });
    } else
      d.text(entry.title, {
        x: L + 0.25,
        y: yy,
        w: POLL_WIDTH - 0.4,
        h,
        size: 15,
        bold: true,
        valign: "middle",
      });
  });
  const url = voteUrl(pollId);
  const pw = 12.94 - PANEL;
  d.box(PANEL, 1.75, pw, B - 1.75, { fill: "panel", line: "border" });
  d.text("VOTE ON YOUR PHONE", {
    x: PANEL + 0.25,
    y: 2.05,
    w: pw - 0.5,
    h: 0.3,
    size: 12,
    mono: true,
    color: "teal",
  });
  d.text("During the live, this panel shows the QR code and the host's results.", {
    x: PANEL + 0.25,
    y: 2.5,
    w: pw - 0.5,
    h: 0.95,
    size: 15,
  });
  d.text(url.replace("https://", "").replace("/vote/", "\n/vote/"), {
    x: PANEL + 0.25,
    y: 3.65,
    w: pw - 0.5,
    h: 0.75,
    size: 12,
    mono: true,
    color: "teal",
  });
  d.link(url, `Vote: ${slide.title}`, PANEL, 1.75, pw, B - 1.75);
}

/** The three roads of a decision with their trade-offs, one row per road. */
function roads(d: Draw, slide: DeckSlide, item: DesignDecision) {
  let y = top(slide);
  y += d.text(item.context, { x: L, y, w: W, h: 0.5, size: 13, color: "muted" }) + 0.15;
  const gap = 0.12;
  const h = (B - y - gap * 2) / 3;
  const columns = [4.25, 8.65];
  const cw = 4.15;
  item.options.forEach((option, i) => {
    const yy = y + i * (h + gap);
    d.box(L, yy, W, h, { fill: "panel", line: "border" });
    d.text(LETTERS[i] ?? "", {
      x: L + 0.18,
      y: yy + 0.1,
      w: 0.4,
      h: 0.45,
      size: 22,
      bold: true,
      color: "teal",
    });
    d.text(option.name, { x: L + 0.62, y: yy + 0.12, w: 3.05, h: 0.56, size: 15, bold: true });
    d.text(option.summary, {
      x: L + 0.18,
      y: yy + 0.72,
      w: 3.5,
      h: h - 0.8,
      size: 11.5,
      color: "muted",
    });
    [
      { label: "PROS", items: option.pros, mark: "+", color: "green" as const },
      { label: "CONS", items: option.cons, mark: "−", color: "rose" as const },
    ].forEach((list, n) => {
      const x = columns[n] ?? 0;
      d.text(list.label, {
        x,
        y: yy + 0.12,
        w: cw,
        h: 0.22,
        size: 10,
        mono: true,
        color: list.color,
      });
      d.text(list.items.map((value) => `${list.mark} ${value}`).join("\n"), {
        x,
        y: yy + 0.42,
        w: cw,
        h: h - 0.5,
        size: 12,
      });
    });
  });
}

/** The recommended road: the three options with the pick highlighted, why, and when to revisit. */
function road(d: Draw, slide: DeckSlide, item: DesignDecision) {
  let y = top(slide);
  const w = (W - 0.3) / 3;
  item.options.forEach((option, i) => {
    const rec = option.id === item.rec;
    const x = L + i * (w + 0.15);
    d.box(x, y, w, 0.62, {
      fill: rec ? "panel2" : "panel",
      line: rec ? "teal" : "border",
      lw: rec ? 2 : 1,
    });
    d.text(optionLabel(i, option.name), {
      x: x + 0.15,
      y,
      w: w - 0.3,
      h: 0.62,
      size: 13,
      bold: rec,
      color: rec ? "teal" : "muted",
      valign: "middle",
    });
  });
  y += 0.9;
  d.text("WHY THIS ROAD", { x: L, y, w: W, h: 0.25, size: 11, mono: true, color: "teal" });
  y += 0.38;
  const panel = 1.15;
  d.text(item.rationale, { x: L, y, w: W, h: B - panel - 0.25 - y, size: 18 });
  d.box(L, B - panel, W, panel, { fill: "panel", line: null });
  d.box(L, B - panel, 0.07, panel, { fill: "teal", line: null, r: 0 });
  d.text("REVISIT WHEN", {
    x: L + 0.3,
    y: B - panel + 0.12,
    w: 4,
    h: 0.25,
    size: 11,
    mono: true,
    color: "teal",
  });
  d.text(capitalize(item.revisit), {
    x: L + 0.3,
    y: B - panel + 0.45,
    w: W - 0.6,
    h: panel - 0.55,
    size: 15,
    bold: true,
  });
}

/** Decision by decision: the recommended road and the condition that would change it. */
function verdict(d: Draw, slide: DeckSlide) {
  let y = top(slide);
  y += d.text(slide.subtitle ?? "", { x: L, y, w: W, h: 0.5, size: 14, color: "muted" }) + 0.2;
  const columns = [
    { x: L, w: 2.0, label: "DECISION" },
    { x: 2.55, w: 4.65, label: "RECOMMENDED ROAD" },
    { x: 7.4, w: 5.5, label: "REVISIT WHEN" },
  ];
  columns.forEach((column) =>
    d.text(column.label, {
      x: column.x,
      y,
      w: column.w,
      h: 0.25,
      size: 10,
      mono: true,
      color: "teal",
    }),
  );
  y += 0.35;
  const rh = (B - y) / DECISIONS.length;
  DECISIONS.forEach((item, i) => {
    const yy = y + i * rh;
    d.box(L, yy, W, 0.014, { fill: "border", line: null, r: 0 });
    const cells = [
      { text: `${i + 1}. ${item.label}`, size: 15, bold: true, color: "foreground" as const },
      { text: item.recTitle, size: 14, bold: false, color: "foreground" as const },
      { text: capitalize(item.revisit), size: 12, bold: false, color: "muted" as const },
    ];
    cells.forEach((cell, n) => {
      const column = columns[n]!;
      d.text(cell.text, {
        x: column.x,
        y: yy + 0.1,
        w: column.w,
        h: rh - 0.18,
        size: cell.size,
        bold: cell.bold,
        color: cell.color,
      });
    });
  });
}

/** Live path and history path, with the history lane aligned under the ingestion API. */
function architecture(d: Draw, slide: DeckSlide) {
  const y0 = top(slide);
  const gap = 0.38;
  const bw = (W - gap * 5) / 6;
  const bh = 1.08;
  const lanes = [
    { y: y0, offset: 0 },
    { y: y0 + 1.95, offset: 2 },
  ];
  ARCHITECTURE.forEach((lane, n) => {
    const { y, offset } = lanes[n]!;
    d.text(lane.name.toUpperCase(), {
      x: L,
      y,
      w: 4,
      h: 0.25,
      size: 11,
      mono: true,
      color: "teal",
    });
    lane.nodes.forEach((node, i) => {
      const x = L + (i + offset) * (bw + gap);
      const key = "key" in node && node.key;
      d.box(x, y + 0.38, bw, bh, {
        fill: key ? "panel2" : "panel",
        line: key ? "teal" : "border",
        lw: key ? 2 : 1,
      });
      d.text(node.label, {
        x: x + 0.12,
        y: y + 0.48,
        w: bw - 0.24,
        h: 0.55,
        size: 14,
        bold: true,
        color: key ? "teal" : "foreground",
      });
      d.text(node.sub, {
        x: x + 0.12,
        y: y + 1.06,
        w: bw - 0.24,
        h: 0.3,
        size: 11,
        color: "muted",
      });
      if (i < lane.nodes.length - 1)
        d.line(
          [
            [x + bw + 0.05, y + 0.38 + bh / 2],
            [x + bw + gap - 0.05, y + 0.38 + bh / 2],
          ],
          { color: "teal" },
        );
    });
  });
  const ingest = L + 2 * (bw + gap) + bw / 2;
  d.line(
    [
      [ingest, y0 + 0.38 + bh + 0.05],
      [ingest, y0 + 1.95 + 0.33],
    ],
    { color: "dim", dash: true, arrow: false },
  );
  const panelY = y0 + 1.95 + 0.38 + bh + 0.35;
  d.box(L, panelY, W, 0.62, { fill: "panel", line: null });
  d.box(L, panelY, 0.07, 0.62, { fill: "teal", line: null, r: 0 });
  d.text(slide.takeaway ?? "", {
    x: L + 0.3,
    y: panelY,
    w: W - 0.6,
    h: 0.62,
    size: 15,
    bold: true,
    color: "teal",
    valign: "middle",
  });
}

export function ep006PresentationNodes(slide: DeckSlide): Primitive[] {
  if (slide.layout !== "canvas") return slide.nodes;
  const d = new Draw();
  const item = decision(slide);
  if (slide.pollId) poll(d, slide, slide.pollId);
  else if (item && slide.id.startsWith("roads-")) roads(d, slide, item);
  else if (item && slide.id.startsWith("road-")) road(d, slide, item);
  else if (slide.id === "verdict") verdict(d, slide);
  else if (slide.id === "architecture") architecture(d, slide);
  else return slide.nodes;
  return [...slide.nodes, ...d.nodes];
}
