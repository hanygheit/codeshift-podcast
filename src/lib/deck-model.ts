import type { Episode } from "@/content/types";
import { getResource } from "@/content/resources";
import { formatDate, pad } from "@/content/episodes";
import { EXECUTIVE_BRIEFS, type BriefPage } from "@/content/executive-briefs";
import metrics from "./deck-font-metrics.json";
import logo from "@/assets/codeshift-logo.png.asset.json";
import { ep003PresentationNodes } from "@/content/ep003-presentation";
import { ep004PresentationNodes } from "@/content/ep004-presentation";
import { livePollSlideNodes } from "@/content/live-poll-slide";
import { ep005PresentationNodes } from "@/content/ep005-presentation";
import { ep006PresentationNodes } from "@/content/ep006-presentation";
import { ep007PresentationNodes } from "@/content/ep007-presentation";
import { ep008PresentationNodes } from "@/content/ep008-presentation";
import { ep009PresentationNodes } from "@/content/ep009-presentation";
import { ep010PresentationNodes } from "@/content/ep010-presentation";
import { spotTheBugsSlideNodes } from "@/content/ep005-bug-challenge-slide";

export const SLIDE_WIDTH = 1920;
export const SLIDE_HEIGHT = 1080;
export type FontRole = "title" | "body" | "mono";
export type Ink =
  | "background"
  | "foreground"
  | "muted"
  | "primary"
  | "teal"
  | "panel"
  | "border"
  | "panel2"
  | "dim"
  | "amber"
  | "violet"
  | "rose"
  | "green"
  | "qr-background"
  | "qr-foreground";
/** Optional build and motion hints. Static output (PDF, thumbnails, reading) shows the finished slide. */
export interface PrimitiveMotion {
  /** Live mode shows the node from this step on. */
  step?: number;
  /** Live mode removes the node at this step; the finished slide leaves it out. */
  until?: number;
  /** How the node arrives: drawn along its path, or moved in from an offset in pixels. */
  enter?: "draw" | { dx: number; dy: number };
  /** Seconds to wait before it arrives. */
  delay?: number;
  /** Continuous motion: `flow` runs a dashed line, `float` lifts the node gently. */
  motion?: "flow" | "float";
}
export type Primitive = PrimitiveMotion & (
  | {
      kind: "text";
      x: number;
      y: number;
      width: number;
      size: number;
      font: FontRole;
      ink: Ink;
      lines: string[];
    }
  | { kind: "rect"; x: number; y: number; width: number; height: number; ink: Ink }
  | { kind: "image"; x: number; y: number; width: number; height: number; src: string }
  | {
      kind: "link";
      x: number;
      y: number;
      width: number;
      height: number;
      url: string;
      label: string;
    }
  | {
      /**
       * Vector shape. `d` uses only absolute M/L/C/Z commands; x/y/width/height are its
       * bounding box on the slide. Optional tx/ty/scale place unit-space paths such as icons.
       */
      kind: "path";
      x: number;
      y: number;
      width: number;
      height: number;
      d: string;
      fill?: Ink;
      stroke?: Ink;
      strokeWidth?: number;
      dash?: number[];
      opacity?: number;
      round?: boolean;
      tx?: number;
      ty?: number;
      scale?: number;
    }
);
export interface DeckEntry {
  title: string;
  body: string;
  url?: string;
  meta?: string;
}
export interface DeckSlide {
  id: string;
  section: string;
  part: "summary" | "resources";
  title: string;
  entries: DeckEntry[];
  subtitle?: string;
  image?: string;
  /** `canvas` renders the shared frame and title only; an episode module draws the body. */
  layout?:
    "cover" | "statement" | "comparison" | "matrix" | "flow" | "map" | "directory" | "canvas";
  takeaway?: string;
  cards?: boolean;
  emphasis?: number;
  pollId?: string;
  objective?: string;
  topics?: string;
  packageId?: string;
  aliases?: string[];
  nodes: Primitive[];
}
/** Advance width of one line, from the bundled font metrics shared by SVG and PDF. */
export function measureText(value: string, size: number, font: FontRole): number {
  const map = metrics[font] as Record<string, number>;
  return Array.from(value).reduce((n, c) => n + (map[c] ?? 0.6) * size, 0);
}
export function wrapText(value: string, width: number, size: number, font: FontRole): string[] {
  const measure = (s: string) => measureText(s, size, font);
  const lines: string[] = [];
  for (const paragraph of value.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
  }
  return lines;
}
function layoutSlide(s: DeckSlide, ep: Episode, index: number, total: number): Primitive[] {
  const nodes: Primitive[] = [];
  const rect = (x: number, y: number, width: number, height: number, ink: Ink) =>
    nodes.push({ kind: "rect", x, y, width, height, ink });
  const panel = (x: number, y: number, width: number, height: number, ink: Ink = "panel") => {
    const r = Math.min(20, width / 2, height / 2);
    const k = r * 0.55228475;
    nodes.push({
      kind: "path",
      x,
      y,
      width,
      height,
      fill: ink,
      d: `M${x + r} ${y}L${x + width - r} ${y}C${x + width - r + k} ${y} ${x + width} ${y + r - k} ${x + width} ${y + r}L${x + width} ${y + height - r}C${x + width} ${y + height - r + k} ${x + width - r + k} ${y + height} ${x + width - r} ${y + height}L${x + r} ${y + height}C${x + r - k} ${y + height} ${x} ${y + height - r + k} ${x} ${y + height - r}L${x} ${y + r}C${x} ${y + r - k} ${x + r - k} ${y} ${x + r} ${y}Z`,
    });
  };
  const text = (
    value: string,
    x: number,
    y: number,
    width: number,
    size = 40,
    font: FontRole = "body",
    ink: Ink = "foreground",
  ) => {
    const lines = wrapText(value, width, size, font);
    nodes.push({ kind: "text", x, y, width, size, font, ink, lines });
    return lines.length * size * 1.3;
  };
  const link = (url: string, label: string, x: number, y: number, width: number, height: number) =>
    nodes.push({ kind: "link", url, label, x, y, width, height });
  rect(0, 0, 1920, 1080, "background");
  rect(0, 0, 1920, 100, "panel");
  rect(0, 0, 8, 100, "teal");
  nodes.push({ kind: "image", x: 56, y: 26, width: 54, height: 54, src: logo.url });
  text(`CodeShift / EP${pad(ep.number)}`, 130, 36, 850, 26, "mono", "muted");
  text(
    s.part === "resources" ? "B / RESOURCES & REFERENCES" : "A / EXECUTIVE BRIEF",
    1230,
    36,
    634,
    26,
    "mono",
    "teal",
  );
  rect(56, 100, 1808, 2, "border");
  rect(56, 128, 5, 28, "teal");
  text(s.section.toUpperCase(), 78, 128, 1786, 26, "mono", "teal");
  if (s.layout === "cover" && ep.presentationCover) {
    // Live-conversation backdrop: title + hook on the left, human-led workflow on the right.
    const cover = ep.presentationCover;
    const subtitleLines = cover.subtitle.split("\n");
    const repeatsTitle =
      subtitleLines[0]?.trim().toLowerCase() === ep.shortTitle.trim().toLowerCase();
    const subtitle = repeatsTitle ? subtitleLines.slice(1).join("\n") : cover.subtitle;
    const titleSize = repeatsTitle
      ? Math.max(
          80,
          Math.min(104, Math.floor((1000 / measureText(ep.shortTitle, 104, "title")) * 104)),
        )
      : 104;
    let y = 196;
    y += text(ep.shortTitle, 56, y, 1000, titleSize, "title") + 10;
    if (subtitle) y += text(subtitle, 56, y, 1000, 46, "body", "muted");
    rect(56, y + 44, 120, 6, "teal");
    const hook = cover.question.split(/(?<=[.?!])\s+/);
    const hookTop = y + 92,
      hookHeight = hook.length * 78 + 64;
    panel(56, hookTop, 1010, hookHeight);
    rect(56, hookTop, 8, hookHeight, "teal");
    hook.forEach((line, i) =>
      text(line, 104, hookTop + 38 + i * 78, 940, 60, "title", i ? "teal" : "foreground"),
    );
    panel(1140, 190, 724, 760);
    const railX = 1190,
      rowTop = (i: number) => 214 + i * 168,
      mid = (i: number) => rowTop(i) + 64;
    rect(railX - 2, mid(0), 4, mid(cover.stages.length - 1) - mid(0), "teal");
    cover.stages.forEach((stage, i) => {
      const top = rowTop(i),
        c = mid(i),
        last = i === cover.stages.length - 1;
      const x = stage.agent ? 1300 : 1240;
      const accent: Ink = stage.agent ? "primary" : "teal";
      if (stage.agent) {
        // Delegated work runs inside a bounded box, branching off the engineer's rail.
        rect(railX, c - 2, x - railX, 4, "primary");
        panel(x, top - 14, 1864 - x, 156, "panel2");
        rect(x, top - 14, 1864 - x, 6, "primary");
        [120, 76, 144, 96].forEach((w, n) =>
          rect(1696 + (n % 2) * 24, top + 30 + n * 26, w, 10, n === 2 ? "primary" : "border"),
        );
      }
      rect(railX - 20, c - 20, 40, 40, accent);
      if (!stage.agent && !last) rect(railX - 10, c - 10, 20, 20, "background");
      if (i === cover.stages.length - 2)
        [0, 1, 2].forEach((n) => rect(1784 + n * 28, top + 16, 16, 16, "teal"));
      const pad = stage.agent ? 24 : 0;
      text(
        `${String(i + 1).padStart(2, "0")} · ${stage.role.toUpperCase()}`,
        x + pad,
        top + 10,
        stage.agent ? 330 : 620,
        26,
        "mono",
        accent,
      );
      text(stage.title, x + pad, top + 54, stage.agent ? 330 : 624, 46, "title");
    });
    text("Watch the episode >", 1240, 892, 600, 30, "mono", "teal");
    rect(1240, 934, 340, 2, "teal");
    link(ep.youtubeUrl, "Watch the episode", 1240, 880, 600, 60);
  } else if (s.layout === "cover") {
    const h = text(ep.shortTitle, 56, 235, 1000, 88, "title");
    text("Executive Episode Brief", 56, 255 + h, 970, 42, "body", "muted");
    text(
      `${formatDate(ep.scheduledDate)}\nHany Saad & Ahmed Mamdoh`,
      56,
      676,
      990,
      34,
      "body",
      "muted",
    );
    rect(56, 844, 760, 88, "primary");
    text("Watch Full Episode >", 90, 863, 692, 40, "title", "background");
    link(ep.youtubeUrl, "Watch Full Episode", 56, 844, 760, 88);
    if (s.image)
      nodes.push({ kind: "image", x: 1110, y: 285, width: 754, height: 480, src: s.image });
  } else {
    const titleSize = s.layout === "directory" ? 58 : s.layout === "canvas" ? 56 : 68;
    const titleHeight = text(s.title, 56, 190, 1808, titleSize, "title");
    let start = 190 + titleHeight + 32;
    if (s.layout === "canvas") {
      // The body is drawn by the episode's presentation module.
    } else if (s.layout === "directory") {
      const left = s.packageId ? 520 : 0,
        gap = s.packageId ? 54 : 0;
      if (s.packageId) {
        text("LEARNING OBJECTIVE", 56, start, 520, 26, "mono", "teal");
        let y = start + 52;
        y += text(s.objective ?? "", 56, y, 520, 42, "title") + 44;
        text("WHAT TO LEARN", 56, y, 520, 26, "mono", "teal");
        y += 52;
        text(s.topics ?? "", 56, y, 520, 36, "body", "muted");
        rect(594, start, 2, 970 - start, "border");
      }
      const x0 = 56 + left + gap,
        available = 1808 - left - gap;
      const columns = s.entries.length > 5 ? 2 : 1,
        colWidth = (available - (columns - 1) * 36) / columns;
      const rows = Math.ceil(s.entries.length / columns),
        rowHeight = (968 - start) / Math.max(rows, 1);
      s.entries.forEach((e, i) => {
        const col = Math.floor(i / rows),
          row = i % rows,
          x = x0 + col * (colWidth + 36),
          y = start + row * rowHeight;
        const h = text(
          `${e.title} >`,
          x,
          y,
          colWidth,
          s.entries.length > 8 ? 32 : s.cards ? 44 : 36,
          "title",
          "teal",
        );
        // One concise metadata line avoids overlapping provider/access labels in dense directories.
        text(
          [e.body, e.meta].filter(Boolean).join(" · "),
          x,
          y + h + 10,
          colWidth,
          s.cards ? 32 : 28,
          "body",
          "muted",
        );
        rect(x, y + rowHeight - 10, colWidth, 1, "border");
        if (e.url) link(e.url, e.title, x, y, colWidth, rowHeight - 10);
      });
    } else {
      if (s.subtitle) start += text(s.subtitle, 56, start, 1760, 34, "body", "muted") + 30;
      let bottom = 966;
      if (s.takeaway) {
        const height = wrapText(s.takeaway, 1704, 34, "title").length * 34 * 1.3 + 36;
        bottom -= height + 24;
        panel(56, bottom + 24, 1808, height);
        rect(56, bottom + 24, 6, height, "teal");
        text(s.takeaway, 88, bottom + 42, 1704, 34, "title", "teal");
      }
      const available = bottom - start;
      if (s.layout === "statement") {
        const rh = available / s.entries.length;
        s.entries.forEach((e, i) => {
          const y = start + i * rh;
          text(String(i + 1).padStart(2, "0"), 56, y + 4, 90, 42, "mono", "teal");
          const h = text(e.title.replace(/^\d+ \/ /, ""), 178, y, 1650, 48, "title");
          text(e.body, 178, y + h + 14, 1620, 40, "body", "muted");
          if (i < s.entries.length - 1) rect(178, y + rh - 22, 1650, 1, "border");
        });
      } else if (s.layout === "comparison") {
        const width = 852;
        s.entries.forEach((e, i) => {
          const x = 56 + i * 956;
          rect(x, start, 80, 6, i ? "teal" : "primary");
          const h = text(e.title, x, start + 38, width, 52, "title", i ? "teal" : "foreground");
          let y = start + 60 + h;
          e.body.split("\n").forEach((line) => {
            y += text(line, x, y, width, s.cards ? 40 : 44, "body", "muted") + (s.cards ? 16 : 36);
          });
        });
        rect(956, start, 2, available, "border");
      } else if (s.layout === "flow") {
        if (s.cards) {
          const rows = s.entries.length > 4 ? 2 : 1,
            perRow = Math.ceil(s.entries.length / rows),
            gap = 36;
          const height = (available - (rows - 1) * gap) / rows;
          s.entries.forEach((e, i) => {
            const row = Math.floor(i / perRow),
              col = i % perRow,
              count = Math.min(perRow, s.entries.length - row * perRow);
            const width = (1808 - (count - 1) * gap) / count,
              x = 56 + col * (width + gap),
              y = start + row * (height + gap);
            const accent = i === s.emphasis ? "teal" : "primary";
            panel(x, y, width, height);
            rect(x, y, width, 6, accent);
            if (rows > 1) {
              text(String(i + 1).padStart(2, "0"), x + 20, y + 24, 70, 32, "mono", "teal");
              const h = text(e.title, x + 92, y + 20, width - 112, 40, "title");
              text(e.body, x + 20, y + 36 + h, width - 40, 36, "body", "muted");
            } else {
              text(String(i + 1).padStart(2, "0"), x + 24, y + 28, width - 48, 36, "mono", "teal");
              const h = text(
                e.title,
                x + 24,
                y + 100,
                width - 48,
                46,
                "title",
                i === s.emphasis ? "teal" : "foreground",
              );
              text(e.body, x + 24, y + 120 + h, width - 48, 40, "body", "muted");
            }
            if (col < count - 1)
              text(">", x + width + 8, y + height / 2 - 18, 24, 30, "mono", "teal");
          });
        } else {
          const width = (1808 - (s.entries.length - 1) * 40) / s.entries.length;
          rect(56, start + 60, 1808, 4, "primary");
          s.entries.forEach((e, i) => {
            const x = 56 + i * (width + 40);
            rect(x, start + 30, 80, 60, "background");
            text(String(i + 1).padStart(2, "0"), x, start + 36, width, 40, "mono", "teal");
            const h = text(e.title, x, start + 120, width, 46, "title");
            text(e.body, x, start + 146 + h, width, 40, "body", "muted");
          });
        }
      } else {
        const columns = s.layout === "map" ? 3 : s.entries.length === 3 ? 3 : 2;
        const rows = Math.ceil(s.entries.length / columns),
          width = (1808 - (columns - 1) * 48) / columns,
          height = (available - (rows - 1) * 36) / rows;
        s.entries.forEach((e, i) => {
          const x = 56 + (i % columns) * (width + 48),
            y = start + Math.floor(i / columns) * (height + 36);
          const inset = s.cards ? 24 : 0,
            contentWidth = width - inset * 2;
          if (s.cards) panel(x, y, width, height);
          rect(
            x,
            y,
            s.cards ? width : 72,
            5,
            i === s.emphasis ? "teal" : i % 2 ? "primary" : "teal",
          );
          const h = text(
            e.title,
            x + inset,
            y + 30,
            contentWidth,
            s.layout === "map" ? 40 : s.cards ? 44 : 46,
            "title",
            i === s.emphasis ? "teal" : "foreground",
          );
          rect(56, 992, 1808, 1, "border");
          text(
            e.body,
            x + inset,
            y + 50 + h,
            contentWidth,
            s.layout === "map" ? 36 : 40,
            "body",
            "muted",
          );
        });
      }
    }
  }
  text(
    s.layout === "cover" && ep.presentationCover
      ? "CodeShift — Think Beyond the Code."
      : "Think Beyond the Code.",
    56,
    1016,
    1200,
    24,
    "mono",
    "muted",
  );
  text(
    `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`,
    1640,
    1016,
    224,
    24,
    "mono",
    "muted",
  );
  rect(0, 1074, 1920, 6, "border");
  rect(0, 1074, (1920 * (index + 1)) / total, 6, "teal");
  return nodes;
}
export function buildDeck(ep: Episode): DeckSlide[] {
  const slides: DeckSlide[] = [];
  const add = (s: Omit<DeckSlide, "nodes">) => slides.push({ ...s, nodes: [] });
  add({
    id: "cover",
    title: ep.shortTitle,
    section: `Episode ${pad(ep.number)}`,
    part: "summary",
    layout: "cover",
    image: ep.thumbnail,
    ...(ep.presentationCover
      ? { subtitle: `${ep.presentationCover.subtitle}\n${ep.presentationCover.question}` }
      : {}),
    entries:
      ep.presentationCover?.stages.map((stage) => ({ title: stage.title, body: stage.role })) ?? [],
  });
  const pages = EXECUTIVE_BRIEFS[ep.id];
  const addPage = ({ last: _last, ...p }: BriefPage) =>
    add({
      ...p,
      part: "summary",
      entries:
        p.layout === "map"
          ? (ep.brief?.packages ?? []).map((e) => ({
              title: `${e.id} / ${e.name.replace(" — Optional", "")}${e.id === "P06" ? " (Optional)" : ""}`,
              body: e.outcome,
            }))
          : p.entries,
    });
  if (pages) pages.filter((p) => !p.last).forEach(addPage);
  else {
    add({
      id: "summary",
      title: "Episode in 60 seconds",
      section: "Core lessons",
      part: "summary",
      layout: "statement",
      entries: ep.takeaways.slice(0, 3).map((title) => ({ title, body: "" })),
    });
    add({
      id: "actions",
      title: "Your next practical steps",
      section: "Action items",
      part: "summary",
      layout: "matrix",
      entries: ep.actionItems.map((body, i) => ({ title: `${i + 1} / Take action`, body })),
    });
  }
  const seen = new Set<string>();
  const entry = (r: {
    title: string;
    provider: string;
    url: string;
    access?: string;
    ref?: string;
  }): DeckEntry => ({
    title: `${r.ref ? `${r.ref} / ` : ""}${r.title}`,
    body: r.provider,
    url: r.url,
    ...(r.access ? { meta: r.access } : {}),
  });
  const groups = ep.brief?.resourceGroups ?? [];
  const extra: DeckEntry[] = [];
  if (ep.brief?.packages)
    groups.forEach((g, i) => {
      const entries = g.items
        .filter((r) => {
          if (seen.has(r.url) && !r.showDuplicateUrl) return false;
          seen.add(r.url);
          return true;
        })
        .map(entry);
      const pkg = ep.brief?.packages?.[i];
      if (pkg)
        add({
          id: `resources-${i + 1}`,
          title: `${pkg.id} — ${pkg.name}`,
          section: pkg.id === "P06" ? "Optional specialization" : "Learning resources",
          part: "resources",
          layout: "directory",
          packageId: pkg.id,
          objective: pkg.outcome,
          topics: pkg.topics,
          entries,
        });
      else extra.push(...entries);
    });
  else
    groups.forEach((g) =>
      g.items.forEach((r) => {
        if (!seen.has(r.url) || r.showDuplicateUrl) {
          seen.add(r.url);
          extra.push(entry(r));
        }
      }),
    );
  ep.resourceIds.forEach((id) => {
    const r = getResource(id);
    if (r && !seen.has(r.url)) {
      seen.add(r.url);
      extra.push({ title: r.title, body: r.provider, url: r.url, meta: r.level });
    }
  });
  ep.brief?.caseStudy?.links.forEach((r) => {
    if (!seen.has(r.url)) {
      seen.add(r.url);
      extra.push({ title: r.label, body: "WorxForge", url: r.url, meta: "Reference" });
    }
  });
  if (ep.brief?.packages) {
    if (extra.length)
      add({
        id: "references",
        title: "Engineering & adoption references",
        section: "Further reading",
        part: "resources",
        layout: "directory",
        entries: extra,
      });
  } else {
    const split = Math.ceil(extra.length / 2);
    [extra.slice(0, split), extra.slice(split)].forEach((entries, i) => {
      if (entries.length)
        add({
          id: i ? "references" : "resources-1",
          title:
            ep.resourceSlideTitles?.[i] ??
            (i ? "AI workflows & engineering references" : "Foundations & practical development"),
          section: "Learning resources",
          part: "resources",
          layout: "directory",
          cards: pages?.some((p) => p.cards) ?? false,
          entries,
        });
    });
  }
  // Pages flagged `last` close the deck after the resource slides.
  pages?.filter((p) => p.last).forEach(addPage);
  slides.forEach((s, i) => {
    s.aliases = legacyAliases(s);
    s.nodes = layoutSlide(s, ep, i, slides.length);
    if (ep.id === "ep003") s.nodes = ep003PresentationNodes(s);
    if (ep.id === "ep004") s.nodes = ep004PresentationNodes(s);
    if (ep.id === "ep005") s.nodes = ep005PresentationNodes(s);
    if (ep.id === "ep006") s.nodes = ep006PresentationNodes(s);
    if (ep.id === "ep007") s.nodes = ep007PresentationNodes(s);
    if (ep.id === "ep008") s.nodes = ep008PresentationNodes(s);
    if (ep.id === "ep009") s.nodes = ep009PresentationNodes(s);
    if (ep.id === "ep010") s.nodes = ep010PresentationNodes(s, i, slides.length);
    const poll = ep.livePolls?.[s.id];
    if (poll?.challenge === "spot-the-bugs")
      s.nodes = spotTheBugsSlideNodes(s, { index: i + 1, total: slides.length });
    else if (poll)
      s.nodes = livePollSlideNodes(s, {
        episodeLabel: `CodeShift / EP${pad(ep.number)}`,
        slug: poll.slug,
        ...(poll.highlight !== undefined ? { highlight: poll.highlight } : {}),
        index: i + 1,
        total: slides.length,
        resultsPanel: true,
      });
  });
  return slides;
}
function legacyAliases(s: DeckSlide): string[] {
  const aliases: Record<string, string[]> = {
    summary: ["summary-2", "lessons", "lessons-2"],
    actions: ["takeaways", "practice", "practice-2", "actions-2", "closing", "learning-loop"],
    packages: ["packages-2"],
    adoption: ["playbook-90", "adoption-measures"],
    "career-levels": ["levels", "career-levels-2", "agentic"],
    "case-study": ["case-study-2"],
    "stage-1": ["stages-1-3"],
    "stage-4": ["stages-4-6"],
    "stage-7": ["stages-7-9"],
    references: ["references-2", "references-3", "worxforge-links", "resource-note", "resources-7"],
  };
  if (s.packageId) {
    const n = s.packageId.slice(-1);
    return [`resources-${n}-2`, `resources-${n}-3`, `resources-${n}-4`];
  }
  return aliases[s.id] ?? [];
}
export function slideIndex(slides: DeckSlide[], id?: string) {
  const exact = slides.findIndex((s) => s.id === id);
  if (exact >= 0) return exact;
  const alias = slides.findIndex((s) => s.aliases?.includes(id ?? ""));
  return alias < 0 ? 0 : alias;
}
export function boundedSlide(index: number, total: number) {
  return Math.max(0, Math.min(total - 1, index));
}
