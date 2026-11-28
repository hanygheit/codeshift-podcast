import { Draw } from "@/lib/deck-draw";
import { measureText, wrapText, type DeckSlide, type Primitive } from "@/lib/deck-model";

function cards(d: Draw, slide: DeckSlide, columns: number, rows: number) {
  const gap = 0.2;
  const width = (12.55 - gap * (columns - 1)) / columns;
  const height = (4.38 - gap * (rows - 1)) / rows;
  slide.entries.forEach((entry, i) => {
    const x = 0.4 + (i % columns) * (width + gap);
    const y = 2.25 + Math.floor(i / columns) * (height + gap);
    d.box(x, y, width, height, { fill: "panel", line: "border" });
    const compact = rows === 3;
    d.text(entry.title, {
      x: x + 0.2,
      y: y + 0.12,
      w: width - 0.4,
      h: compact ? 0.42 : 0.65,
      size: compact ? 14 : 16,
      bold: true,
      color: "teal",
    });
    d.text(entry.body, {
      x: x + 0.2,
      y: y + (compact ? 0.6 : 0.85),
      w: width - 0.4,
      h: height - (compact ? 0.72 : 1.0),
      size: compact ? 12 : 14,
      color: "muted",
    });
    if (entry.url) d.link(entry.url, entry.title, x, y, width, height);
  });
}

function incidents(d: Draw, slide: DeckSlide) {
  slide.entries.forEach((entry, i) => {
    const x = 0.4 + i * 6.4;
    d.box(x, 2.27, 6.15, 4.36, { fill: "panel", line: "border" });
    d.text(entry.title, {
      x: x + 0.2,
      y: 2.44,
      w: 5.75,
      h: 0.52,
      size: 15,
      bold: true,
      color: "teal",
    });
    d.text("WHAT THE SOURCE ESTABLISHES", {
      x: x + 0.2,
      y: 3.05,
      w: 5.75,
      h: 0.25,
      size: 10,
      mono: true,
      color: "teal",
    });
    const [establishes = "", decision = ""] = entry.body.split("\nDecision: ");
    d.text(establishes, { x: x + 0.2, y: 3.35, w: 5.75, h: 2.08, size: 14, color: "foreground" });
    d.text("DECISION IT CHANGES", {
      x: x + 0.2,
      y: 5.48,
      w: 5.75,
      h: 0.25,
      size: 10,
      mono: true,
      color: "teal",
    });
    d.text(decision, { x: x + 0.2, y: 5.8, w: 5.75, h: 0.67, size: 13, color: "muted" });
    if (entry.url) d.link(entry.url, entry.title, x, 2.27, 6.15, 4.36);
  });
}

function risks(d: Draw, slide: DeckSlide) {
  const api = slide.id === "owasp-api-top10";
  const highlighted = api ? [0, 2, 3, 4] : [0, 1, 5];
  slide.entries.forEach((entry, i) => {
    const x = 0.4 + Math.floor(i / 5) * 6.38;
    const y = 2.28 + (i % 5) * 0.83;
    d.text(entry.title, {
      x,
      y,
      w: 6.05,
      h: 0.32,
      size: 13,
      bold: true,
      color: highlighted.includes(i) ? "teal" : "foreground",
    });
    d.text(entry.body, { x, y: y + 0.34, w: 6.05, h: 0.42, size: 12.5, color: "muted" });
  });
  d.text(slide.takeaway ?? "", {
    x: 0.4,
    y: 6.52,
    w: 12.3,
    h: 0.35,
    size: 15,
    bold: true,
    color: "teal",
  });
  d.link(
    api
      ? "https://owasp.org/API-Security/editions/2023/en/0x11-t10/"
      : "https://genai.owasp.org/llmrisk/",
    slide.title,
    0.4,
    1.3,
    12.2,
    0.6,
  );
}

function takeaway(d: Draw, value: string) {
  d.box(0.4, 6.55, 12.55, 0.38, { fill: "panel", line: null });
  d.text(value, { x: 0.58, y: 6.6, w: 12.15, h: 0.24, size: 12, bold: true, color: "teal" });
}

export function ep005PresentationNodes(slide: DeckSlide): Primitive[] {
  if (slide.id === "cover") {
    return slide.nodes.map((node) => {
      if (
        node.kind !== "text" ||
        node.font !== "mono" ||
        node.x < 1240 ||
        node.y < 200 ||
        node.y > 800
      )
        return node;
      const value = node.lines.join(" ");
      let size = node.size;
      while (size > 14 && measureText(value, size, node.font) > node.width) size--;
      return { ...node, size, lines: wrapText(value, node.width, size, node.font) };
    });
  }
  if (slide.layout !== "canvas" || slide.id.startsWith("poll-")) return slide.nodes;
  const d = new Draw();
  if (slide.id === "journey") {
    cards(d, slide, 4, 2);
  } else if (slide.id === "green-pr") {
    d.box(1, 2.35, 11.3, 3.75, { fill: "panel", line: "border" });
    d.text("ILLUSTRATIVE EXAMPLE", {
      x: 1.3,
      y: 2.58,
      w: 10.7,
      h: 0.3,
      mono: true,
      size: 12,
      color: "teal",
    });
    d.text(slide.entries[0]!.title, { x: 1.3, y: 3.02, w: 10.6, h: 0.55, size: 23, bold: true });
    d.text("Author: AI coding agent", { x: 1.3, y: 3.7, w: 10, h: 0.35, size: 16, color: "muted" });
    d.text("All checks passed", {
      x: 1.3,
      y: 4.23,
      w: 10,
      h: 0.4,
      size: 18,
      bold: true,
      color: "green",
    });
    d.text("“Returns the right order. All tests pass. Ready to merge.”", {
      x: 1.3,
      y: 4.83,
      w: 10.5,
      h: 0.55,
      size: 17,
    });
    d.text("Would you approve it?", {
      x: 1.3,
      y: 5.45,
      w: 10.5,
      h: 0.45,
      size: 20,
      bold: true,
      color: "teal",
    });
  } else if (slide.id === "trust-boundaries") {
    ["Client", "API / service", "Database"].forEach((label, i) => {
      const x = 0.6 + i * 4.25;
      d.box(x, 2.5, 3.55, 0.8, { fill: "panel", line: "teal" });
      d.text(label, {
        x,
        y: 2.5,
        w: 3.55,
        h: 0.8,
        size: 20,
        bold: true,
        align: "center",
        valign: "middle",
      });
      if (i < 2)
        d.line(
          [
            [x + 3.6, 2.9],
            [x + 4.1, 2.9],
          ],
          { color: "teal" },
        );
      const item = slide.entries[i]!;
      d.text(`${i + 1} / ${item.title}`, {
        x,
        y: 3.65,
        w: 3.55,
        h: 0.4,
        size: 16,
        bold: true,
        color: "teal",
      });
      d.text(item.body, { x, y: 4.2, w: 3.55, h: 1.2, size: 15, color: "muted" });
    });
    takeaway(d, slide.takeaway ?? "");
  } else if (slide.id === "incidents-code" || slide.id === "incidents-agents") {
    incidents(d, slide);
    if (slide.id === "incidents-agents") {
      d.text("Replit: Fortune report >", {
        x: 0.4,
        y: 6.73,
        w: 4,
        h: 0.2,
        size: 10,
        mono: true,
        color: "teal",
      });
      d.link(
        "https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/",
        "Replit: Fortune report",
        0.4,
        6.7,
        4,
        0.3,
      );
    }
  } else if (slide.id === "bad-best-1" || slide.id === "bad-best-2") {
    cards(d, slide, 3, 1);
  } else if (slide.id === "owasp-api-top10" || slide.id === "owasp-llm-top10") {
    risks(d, slide);
  } else if (slide.id === "brief-then-review") {
    cards(d, slide, 2, 1);
    takeaway(d, slide.takeaway ?? "");
  } else if (slide.id === "agent-layers") {
    cards(d, slide, 2, 3);
    takeaway(d, slide.takeaway ?? "");
  } else if (slide.id === "checklist") {
    cards(d, slide, 2, 3);
  } else {
    return slide.nodes;
  }
  return [...slide.nodes, ...d.nodes];
}
