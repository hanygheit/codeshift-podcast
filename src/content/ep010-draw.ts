import icons from "@/assets/deck-icons.json";
import logo from "@/assets/codeshift-logo.png.asset.json";
import { Draw } from "@/lib/deck-draw";
import { measureText, type DeckSlide, type Ink, type Primitive } from "@/lib/deck-model";
import { EP010_AGENDA } from "./ep010-agenda";

/**
 * Drawing kit for EP010's slides. Coordinates are pixels on the 1920 × 1080 canvas.
 * The same few objects return through the whole show: the workshop card, its eight places,
 * the saved bookmark and the booked ticket. Solid shapes use a simple parallel projection.
 */
export type Spot = [number, number];
type Project = (x: number, y: number, z: number) => Spot;
interface TextStyle {
  size?: number;
  color?: Ink;
  bold?: boolean;
  mono?: boolean;
  align?: "left" | "center" | "right";
  top?: boolean;
  nowrap?: boolean;
}
interface BoxStyle {
  fill?: Ink | null;
  /** Fill opacity, 0–1. */
  alpha?: number;
  line?: Ink | null;
  width?: number;
  r?: number;
  dash?: boolean;
}
type Arrival = NonNullable<Primitive["enter"]>;

export const STAGES: [string, string, Ink][] = [
  ["Plan", "clipboard-list", "primary"],
  ["Design", "pencil-ruler", "teal"],
  ["Build", "hammer", "violet"],
  ["Test", "flask-conical", "amber"],
  ["Deploy", "rocket", "rose"],
  ["Maintain", "wrench", "green"],
];
export const FACTORY: [string, string, Ink][] = [
  ["Specification", "file-text", "primary"],
  ["Environment", "container", "teal"],
  ["Execution", "bot", "violet"],
  ["Evaluation", "scan-eye", "amber"],
  ["Feedback", "repeat", "rose"],
];
/** Pure black from the QR tokens: the one ink that darkens a shape in both themes. */
const SHADE: Ink = "qr-foreground";
const ICONS = icons as Record<string, string[]>;
const SITE = "https://codeshift-podcast.lovable.app";
const round = (n: number) => Math.round(n * 10) / 10;

export class Scene {
  private readonly d = new Draw();
  get nodes() {
    return this.d.nodes;
  }
  /** The last Live step used on this slide. */
  get last() {
    return Math.max(0, ...this.nodes.map((node) => node.step ?? 0));
  }

  /** Add motion hints to everything `draw` adds. */
  private tag(draw: () => void, apply: (node: Primitive) => void) {
    const start = this.nodes.length;
    draw();
    this.nodes.slice(start).forEach(apply);
  }
  /** Show from a Live step, optionally arriving from an offset. */
  at(step: number, draw: () => void, enter?: Arrival) {
    this.tag(draw, (node) => {
      node.step = Math.max(node.step ?? 0, step);
      if (enter) node.enter ??= enter;
    });
  }
  /** Show only between two Live steps. The finished slide leaves it out. */
  between(step: number, until: number, draw: () => void) {
    this.tag(draw, (node) => {
      if (step) node.step = step;
      node.until = until;
    });
  }
  arrive(enter: Arrival, draw: () => void, delay = 0) {
    this.tag(draw, (node) => {
      node.enter ??= enter;
      if (delay) node.delay = delay;
    });
  }
  float(draw: () => void) {
    this.tag(draw, (node) => (node.motion = "float"));
  }

  text(value: string, x: number, y: number, w: number, h: number, o: TextStyle = {}) {
    this.d.text(value, {
      x: x / 144,
      y: y / 144,
      w: w / 144,
      h: h / 144,
      size: (o.size ?? 30) / 2,
      color: o.color ?? "foreground",
      bold: o.bold ?? false,
      mono: o.mono ?? false,
      align: o.align ?? "left",
      valign: o.top ? "top" : "middle",
      nowrap: o.nowrap ?? false,
    });
  }
  box(x: number, y: number, w: number, h: number, o: BoxStyle = {}) {
    this.d.box(x / 144, y / 144, w / 144, h / 144, {
      fill: o.fill === undefined ? "panel" : o.fill,
      ft: (1 - (o.alpha ?? 1)) * 100,
      line: o.line ?? null,
      lw: (o.width ?? 3) / 2,
      r: (o.r ?? 22) / 144,
      dash: o.dash ?? false,
    });
  }
  disc(cx: number, cy: number, radius: number, o: BoxStyle = {}) {
    this.d.ellipse(
      (cx - radius) / 144,
      (cy - radius) / 144,
      (radius * 2) / 144,
      (radius * 2) / 144,
      {
        fill: o.fill === undefined ? "panel" : o.fill,
        ft: (1 - (o.alpha ?? 1)) * 100,
        line: o.line ?? null,
        lw: (o.width ?? 3) / 2,
        dash: o.dash ?? false,
      },
    );
  }
  icon(name: string, x: number, y: number, size: number, color: Ink = "foreground") {
    this.d.icon(name, color, x / 144, y / 144, size / 144);
  }
  /** Icon centred in a tinted disc. */
  badge(name: string, cx: number, cy: number, radius: number, ink: Ink, solid = false) {
    this.disc(cx, cy, radius, { fill: ink, alpha: solid ? 1 : 0.18, line: ink });
    this.icon(
      name,
      cx - radius * 0.55,
      cy - radius * 0.55,
      radius * 1.1,
      solid ? "background" : ink,
    );
  }
  line(points: Spot[], color: Ink = "dim", width = 4, arrow = true, dash = false) {
    this.d.line(
      points.map(([x, y]) => [x / 144, y / 144]),
      { color, width: width / 2, arrow, dash },
    );
  }
  /** Dashed line whose dashes travel in the direction of work. */
  flow(points: Spot[], color: Ink = "teal", width = 5, arrow = true) {
    this.tag(
      () => this.line(points, color, width, arrow, true),
      (node) => {
        if (node.kind === "path" && node.dash) node.motion = "flow";
      },
    );
  }
  image(src: string, x: number, y: number, w: number, h: number) {
    this.d.image(src, x / 144, y / 144, w / 144, h / 144);
  }
  link(url: string | undefined, label: string, x: number, y: number, w: number, h: number) {
    if (!url) return;
    const target = url.startsWith("/") ? SITE + url : url;
    this.d.link(target, label, x / 144, y / 144, w / 144, h / 144);
  }
  shape(points: Spot[], ink: Ink, opacity = 1, stroke?: Ink, width = 2) {
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const [x, y] = [round(Math.min(...xs)), round(Math.min(...ys))];
    this.nodes.push({
      kind: "path",
      x,
      y,
      width: round(Math.max(...xs) - x),
      height: round(Math.max(...ys) - y),
      d: points.map(([a, b], i) => `${i ? "L" : "M"}${round(a)} ${round(b)}`).join("") + "Z",
      fill: ink,
      ...(opacity < 1 ? { opacity } : {}),
      ...(stroke ? { stroke, strokeWidth: width } : {}),
    });
  }

  /** Soft light behind a picture: overlapping faint discs. */
  glow(cx: number, cy: number, radius: number, ink: Ink, strength = 0.016) {
    for (let i = 14; i > 0; i--)
      this.disc(cx, cy, (radius * i) / 14, { fill: ink, alpha: strength });
  }

  /** Solid block with a lit top, a front and a side. */
  block(
    p: Project,
    [x, y, z]: [number, number, number],
    [w, d, h]: [number, number, number],
    ink: Ink,
    opacity = 1,
  ) {
    const top = [p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)];
    const front = [p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)];
    const side = [p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)];
    this.shape(front, ink, opacity);
    this.shape(front, SHADE, 0.18 * opacity);
    this.shape(side, ink, opacity);
    this.shape(side, SHADE, 0.44 * opacity);
    this.shape(top, ink, opacity);
  }
  /** Icon lying on a face: `at` maps the icon's own 0–24 grid to the canvas. */
  faceIcon(name: string, at: (u: number, v: number) => Spot, ink: Ink, width = 5) {
    for (const path of ICONS[name] ?? []) {
      const spots: Spot[] = [];
      let pen: Spot = [0, 0];
      // The set is absolute M/L/H/V/C/Z, so every point can be placed on its own.
      const d = path.replace(/([MLHVC])([^MLHVCZ]*)/g, (_, command: string, values: string) => {
        const n = (values.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
        const points: Spot[] = [];
        if (command === "H") points.push([n.at(-1)!, pen[1]]);
        else if (command === "V") points.push([pen[0], n.at(-1)!]);
        else for (let i = 0; i + 1 < n.length; i += 2) points.push([n[i]!, n[i + 1]!]);
        pen = points.at(-1)!;
        const placed = points.map(([u, v]) => at(u, v));
        spots.push(...placed);
        const text = placed.map(([x, y]) => `${round(x)} ${round(y)}`);
        if (command === "C") return `C${text.join(" ")}`;
        return text.map((point, i) => `${command === "M" && !i ? "M" : "L"}${point}`).join("");
      });
      const xs = spots.map((s) => s[0]);
      const ys = spots.map((s) => s[1]);
      this.nodes.push({
        kind: "path",
        x: round(Math.min(...xs)),
        y: round(Math.min(...ys)),
        width: round(Math.max(...xs) - Math.min(...xs)),
        height: round(Math.max(...ys) - Math.min(...ys)),
        d,
        stroke: ink,
        strokeWidth: width,
        round: true,
      });
    }
  }

  /** Row of places. Free ones are open seats, taken ones are filled. */
  seats(x: number, y: number, size: number, free: number, ink: Ink = "teal", total = 8) {
    const pitch = size * 1.22;
    for (let i = 0; i < total; i++) {
      const taken = i >= free;
      this.box(x + i * pitch, y, size, size, {
        fill: taken ? "amber" : ink,
        alpha: taken ? 1 : 0.16,
        r: size * 0.26,
      });
      this.icon(
        taken ? "user" : "armchair",
        x + i * pitch + size * 0.17,
        y + size * 0.17,
        size * 0.66,
        taken ? "background" : ink,
      );
    }
    return pitch * total - size * 0.22;
  }

  /** The workshop everyone is talking about. `scale` 1 is 460 × 420. */
  workshop(x: number, y: number, scale: number, state: "open" | "saved" | "booked" = "open") {
    const s = (n: number) => n * scale;
    const ink: Ink = state === "booked" ? "amber" : "teal";
    this.box(x, y, s(460), s(420), { fill: "panel2", line: "border", r: s(30) });
    this.box(x + s(14), y + s(14), s(432), s(138), { fill: "violet", alpha: 0.28, r: s(20) });
    this.icon("bot", x + s(40), y + s(42), s(82), "violet");
    this.icon("sparkles", x + s(372), y + s(36), s(44), "violet");
    for (const [i, w] of [150, 100].entries())
      this.box(x + s(150), y + s(62 + i * 30), s(w), s(14), {
        fill: "violet",
        alpha: 0.5,
        r: s(7),
      });
    this.text("Workshop", x + s(28), y + s(166), s(404), s(58), { size: s(44), bold: true });
    this.seats(x + s(28), y + s(236), s(42), state === "booked" ? 7 : 8);
    const label = state === "saved" ? "Saved" : state === "booked" ? "Booked" : "Save";
    const icon = state === "saved" ? "bookmark-check" : state === "booked" ? "ticket" : "bookmark";
    this.box(x + s(28), y + s(312), s(404), s(80), {
      fill: ink,
      alpha: state === "open" ? 1 : 0.2,
      line: ink,
      r: s(20),
    });
    const color = state === "open" ? "background" : ink;
    this.icon(icon, x + s(136), y + s(331), s(42), color);
    this.text(label, x + s(192), y + s(312), s(230), s(80), { size: s(38), bold: true, color });
  }

  phone(x: number, y: number, w: number, h: number) {
    this.box(x, y, w, h, { fill: "panel", line: "dim", width: 5, r: w * 0.11 });
    this.box(x + w * 0.37, y + 14, w * 0.26, 12, { fill: "dim", r: 6 });
  }
  laptop(x: number, y: number, w: number, h: number) {
    this.box(x, y, w, h, { fill: "panel", line: "dim", width: 5, r: 20 });
    this.shape(
      [
        [x - w * 0.07, y + h + 24],
        [x + w * 1.07, y + h + 24],
        [x + w, y + h + 4],
        [x, y + h + 4],
      ],
      "dim",
    );
  }

  /** Small link labels. Wraps inside `w`; returns the next free y. */
  chips(links: { label: string; url: string }[], x: number, y: number, w: number, size = 25) {
    let left = x;
    for (const { label, url } of links) {
      while (measureText(`${label} >`, size, "title") + 30 > w && size > 22) size--;
      const width = Math.ceil(measureText(`${label} >`, size, "title")) + 30;
      if (left > x && left + width > x + w) {
        left = x;
        y += size + 30;
      }
      this.box(left, y, width, size + 20, { fill: "teal", alpha: 0.16, r: (size + 20) / 2 });
      this.text(`${label} >`, left + 15, y, width - 26, size + 20, {
        size,
        bold: true,
        color: "teal",
        nowrap: true,
      });
      this.link(url, label, left, y, width, size + 20);
      left += width + 10;
    }
    return y + size + 30;
  }

  /** Source line under a diagram. */
  source(entry: DeckSlide["entries"][number], y = 872) {
    this.icon("book-open", 56, y + 3, 30, "muted");
    this.text(`${entry.title} >  ${entry.body}`, 102, y, 1700, 36, { size: 25, color: "muted" });
    this.link(entry.url, entry.title, 56, y - 4, 1750, 44);
  }

  /** Stations the request travels through. The bookmark arrives from the previous one. */
  rail(stations: [string, string, Ink][], current: number) {
    const pitch = 1808 / stations.length;
    const y = 254;
    const x = (i: number) => 56 + pitch * i + 30;
    this.line(
      [
        [x(0), y],
        [x(stations.length - 1), y],
      ],
      "border",
      6,
      false,
    );
    if (current > 0)
      this.line(
        [
          [x(0), y],
          [x(current), y],
        ],
        "teal",
        6,
        false,
      );
    stations.forEach(([name, icon, ink], i) => {
      const active = i === current;
      const width = measureText(name, 30, "title") + 24;
      this.box(x(i), y - 24, width + 44, 48, { fill: "background", r: 0 });
      if (!active) {
        this.disc(x(i), y, 28, { fill: "background" });
        this.disc(x(i), y, 28, {
          fill: i < current ? "teal" : "panel",
          alpha: i < current ? 0.22 : 1,
          line: i < current ? "teal" : "border",
        });
        this.icon(
          i < current ? "check" : icon,
          x(i) - 16,
          y - 16,
          32,
          i < current ? "teal" : "dim",
        );
      }
      this.text(name, x(i) + 46, y - 26, pitch - 84, 52, {
        size: active ? 32 : 28,
        bold: true,
        color: active ? ink : i < current ? "foreground" : "dim",
      });
    });
    if (current < 0) return;
    const ink = stations[current]![2];
    this.arrive({ dx: current ? -pitch : 0, dy: 0 }, () => {
      this.disc(x(current), y, 38, { fill: "background" });
      this.disc(x(current), y, 38, { fill: ink });
      this.icon("bookmark", x(current) - 21, y - 21, 42, "background");
    });
  }

  /** What to ask the coding agent at this stage. */
  ask(label: string, prompt: string, ink: Ink) {
    this.box(56, 314, 1808, 84, { fill: ink, alpha: 0.14, r: 42 });
    this.disc(98, 356, 34, { fill: ink });
    this.icon("bot", 77, 335, 42, "background");
    this.text(label, 152, 314, 240, 84, { size: 28, bold: true, color: ink });
    this.text(prompt, 400, 314, 1430, 84, { size: 32 });
  }

  /** What the stage leaves behind, bottom right. */
  output(value: string, ink: Ink) {
    const width = Math.ceil(measureText(value, 30, "title")) + 250;
    const x = 1864 - width;
    this.box(x, 926, width, 76, { fill: ink, r: 38 });
    this.icon("file-check", x + 26, 944, 40, "background");
    this.text("Output", x + 78, 926, 130, 76, { size: 26, mono: true, color: "background" });
    this.text(value, x + 198, 926, width - 220, 76, { size: 30, bold: true, color: "background" });
    return x;
  }
}

/** Parallel projection: x runs along the line of work, y towards the viewer, z up. */
export const along =
  (ox: number, oy: number, tilt = 0.1, scale = 1): Project =>
  (x, y, z) => [ox + (x * 0.99 - y * 0.5) * scale, oy + (x * tilt + y * 0.36 - z) * scale];
export const isometric =
  (ox: number, oy: number, scale = 1, slope = 0.5): Project =>
  (x, y, z) => [ox + (x - y) * 0.866 * scale, oy + ((x + y) * slope - z) * scale];

const SEGMENTS = Object.values(EP010_AGENDA).map((segment) => ({
  name: segment.name,
  slides: Object.entries(segment.slides) as [string, number][],
}));

/** Background, heading and the hour as a track: seven segments sized by their minutes. */
export function frame(s: DeckSlide, index: number, total: number): Scene {
  const c = new Scene();
  const at = SEGMENTS.findIndex((segment) => segment.slides.some(([id]) => id === s.id));
  c.nodes.push({ kind: "rect", x: 0, y: 0, width: 1920, height: 1080, ink: "background" });
  const grid: string[] = [];
  for (let x = 60; x < 1920; x += 120) grid.push(`M${x} 0L${x} 1080`);
  for (let y = 60; y < 1080; y += 120) grid.push(`M0 ${y}L1920 ${y}`);
  c.nodes.push({
    kind: "path",
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    d: grid.join(""),
    stroke: "border",
    strokeWidth: 1,
    opacity: 0.16,
  });
  c.nodes.push({ kind: "image", x: 56, y: 22, width: 46, height: 46, src: logo.url });
  c.text("CodeShift", 116, 20, 180, 50, { size: 30, bold: true });
  c.text("EP010", 290, 20, 120, 50, { size: 26, mono: true, color: "teal" });
  c.text(at < 0 ? s.section : SEGMENTS[at]!.name, 900, 20, 964, 50, {
    size: 26,
    color: "muted",
    align: "right",
  });
  let x = 56;
  let passed = true;
  SEGMENTS.forEach((segment, i) => {
    const minutes = segment.slides.reduce((sum, [, n]) => sum + n, 0);
    const width = (minutes / 60) * (1808 - 6 * 8);
    c.box(x, 82, width, 8, { fill: "border", r: 4 });
    let done = 0;
    for (const [id, n] of segment.slides) {
      if (passed) done += n;
      if (id === s.id) passed = false;
    }
    if (done || at < 0)
      c.box(x, 82, at < 0 ? width : (width * done) / minutes, 8, {
        fill: i === at ? "teal" : "primary",
        r: 4,
      });
    x += width + 8;
  });
  c.text("Think Beyond the Code.", 56, 1028, 600, 34, { size: 22, mono: true, color: "dim" });
  c.text(`${index + 1} / ${total}`, 1664, 1028, 200, 34, {
    size: 22,
    mono: true,
    color: "dim",
    align: "right",
  });
  return c;
}

/** The sentence to remember. Arrives with the last step of the build. */
export function takeaway(c: Scene, value: string, w = 1808) {
  c.at(c.last, () => {
    c.box(56, 934, 8, 60, { fill: "teal", r: 4 });
    c.text(value, 88, 920, w - 40, 88, { size: 36, bold: true });
  });
}
