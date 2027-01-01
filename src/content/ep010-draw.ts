import { Draw } from "@/lib/deck-draw";
import { measureText, type DeckSlide, type Ink } from "@/lib/deck-model";
import type { ChallengeStep } from "./ep010-challenge";

/** Drawing helpers for EP010's canvas slides. All coordinates are 1920 × 1080 pixels. */
export const INKS: Ink[] = ["primary", "teal", "violet", "amber", "rose", "green"];
export const STAGES = ["Plan", "Design", "Build", "Test", "Deploy", "Maintain"];
const SITE = "https://codeshift-podcast.lovable.app";

interface TextStyle {
  size?: number;
  color?: Ink;
  bold?: boolean;
  mono?: boolean;
  align?: "left" | "center";
  top?: boolean;
}

/** Tag everything `draw` adds with a Live-mode reveal step. */
export function reveal(d: Draw, step: number, draw: () => void) {
  const start = d.nodes.length;
  draw();
  if (step) for (const node of d.nodes.slice(start)) node.step = Math.max(node.step ?? 0, step);
}

/** Text in 1920 × 1080 pixels; shrinks to fit its box. */
export function text(
  d: Draw,
  value: string,
  x: number,
  y: number,
  w: number,
  h: number,
  o: TextStyle = {},
) {
  d.text(value, {
    x: x / 144,
    y: y / 144,
    w: w / 144,
    h: h / 144,
    size: (o.size ?? 32) / 2,
    color: o.color ?? "foreground",
    bold: o.bold ?? false,
    mono: o.mono ?? false,
    align: o.align ?? "left",
    valign: o.top ? "top" : "middle",
  });
}

export function box(
  d: Draw,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: Ink = "panel",
  line?: Ink,
) {
  d.box(x / 144, y / 144, w / 144, h / 144, { fill, line: line ?? null, r: 0.06 });
}

export function arrow(d: Draw, points: [number, number][], color: Ink = "dim") {
  d.line(
    points.map(([x, y]) => [x / 144, y / 144]),
    { color, width: 2 },
  );
}

export function link(
  d: Draw,
  url: string | undefined,
  label: string,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  if (url)
    d.link(url.startsWith("/") ? SITE + url : url, label, x / 144, y / 144, w / 144, h / 144);
}

/** Cards in a grid, or full-width rows for three entries or fewer. */
export function cards(d: Draw, s: DeckSlide) {
  const rows = s.entries.length <= 3;
  const cols = rows ? 1 : s.entries.length === 4 ? 2 : 3;
  const count = Math.ceil(s.entries.length / cols);
  const w = (1808 - (cols - 1) * 24) / cols;
  const h = (610 - (count - 1) * 24) / count;
  s.entries.forEach(({ title, body, url }, i) => {
    const x = 56 + (i % cols) * (w + 24);
    const y = 280 + Math.floor(i / cols) * (h + 24);
    const color = INKS[i % INKS.length]!;
    box(d, x, y, w, h);
    box(d, x, y, 8, h, color);
    if (rows) {
      text(d, title + (url ? " >" : ""), x + 44, y, 560, h, { size: 38, color, bold: true });
      text(d, body, x + 640, y, w - 690, h, { size: 38 });
    } else {
      text(d, title, x + 36, y + 22, w - 66, 92, { size: 35, color, bold: true });
      text(d, body, x + 36, y + 124, w - 66, h - 148, { size: 34, top: true });
    }
    link(d, url, title, x, y, w, h);
  });
}

/** Six stages as a closed loop: Plan to Test across and down, Maintain back to Plan. Needs six entries. */
export function loop(d: Draw, s: DeckSlide) {
  const at = (i: number): [number, number] => [56 + (i < 3 ? i : 5 - i) * 634, i < 3 ? 285 : 585];
  STAGES.forEach((name, i) =>
    reveal(d, i, () => {
      const [x, y] = at(i);
      box(d, x, y, 540, 190);
      box(d, x, y, 540, 8, INKS[i]!);
      text(d, `${i + 1}  ${name}`, x + 30, y + 24, 480, 60, {
        size: 44,
        bold: true,
        color: INKS[i]!,
      });
      text(d, s.entries[i]!.body, x + 30, y + 92, 490, 80, { size: 31 });
      if (i === 1 || i === 2)
        arrow(
          d,
          [
            [x - 84, y + 95],
            [x - 10, y + 95],
          ],
          "teal",
        );
      if (i === 3)
        arrow(
          d,
          [
            [x + 270, y - 100],
            [x + 270, y - 10],
          ],
          "teal",
        );
      if (i > 3)
        arrow(
          d,
          [
            [x + 624, y + 95],
            [x + 550, y + 95],
          ],
          "teal",
        );
      if (i === 5)
        arrow(
          d,
          [
            [x + 270, y - 10],
            [x + 270, y - 100],
          ],
          "amber",
        );
    }),
  );
}

/** The stage strip that stays on screen through the six stage slides. */
export function stageStrip(d: Draw, current: number) {
  STAGES.forEach((name, i) => {
    const active = i === current;
    box(d, 56 + i * 304, 272, 288, 52, active ? INKS[i]! : "panel");
    text(d, name, 56 + i * 304, 272, 288, 52, {
      size: 27,
      bold: active,
      color: active ? "background" : "muted",
      align: "center",
    });
  });
}

/** Clickable link labels in one row. Returns the x after the last one. */
export function chips(
  d: Draw,
  links: { label: string; url: string }[],
  x: number,
  y: number,
  size = 24,
) {
  for (const { label, url } of links) {
    const width = Math.ceil(measureText(`${label} >`, size, "body")) + 32;
    box(d, x, y, width, size + 20, "panel2");
    text(d, `${label} >`, x + 16, y, width - 28, size + 20, { size, color: "teal" });
    link(d, url, label, x, y, width, size + 20);
    x += width + 12;
  }
  return x;
}

/** Challenge days as rows, each with its task and working links. A step without links gets a slim row. */
export function challengeRows(d: Draw, steps: ChallengeStep[], top = 276, height = 618) {
  const gap = 10;
  const slim = 66;
  const full = steps.filter((step) => step.links.length);
  const tall =
    (height - gap * (steps.length - 1) - slim * (steps.length - full.length)) / full.length;
  let y = top;
  steps.forEach(({ label, topic, task, links }, i) => {
    const h = links.length ? tall : slim;
    const rowY = y;
    y += h + gap;
    reveal(d, i, () => {
      box(d, 56, rowY, 1808, h);
      box(d, 56, rowY, 8, h, INKS[i]!);
      text(d, label, 84, rowY, 190, h, { size: 27, mono: true, color: INKS[i]! });
      text(d, topic, 280, rowY, 370, h, { size: 30, bold: true });
      if (!links.length) {
        text(d, task, 670, rowY, 1174, h, { size: 25 });
        return;
      }
      const lines = h > 150 ? 84 : 40;
      const block = (h - lines - 48) / 2;
      text(d, task, 670, rowY + block, 1174, lines, { size: h > 150 ? 29 : 25 });
      chips(d, links, 670, rowY + block + lines + 6, h > 150 ? 25 : 22);
    });
  });
}
