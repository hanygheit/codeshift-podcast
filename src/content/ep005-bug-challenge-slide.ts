import logo from "@/assets/codeshift-logo.png.asset.json";
import pollQr from "@/assets/live-poll-qr.json";
import { Draw } from "@/lib/deck-draw";
import { measureText, wrapText, type DeckSlide, type Ink, type Primitive } from "@/lib/deck-model";

import { BUG_CLOSING, BUG_CODE, BUG_CODE_GEOMETRY, BUG_OPTIONS } from "./ep005-bug-challenge";

export function spotTheBugsSlideNodes(
  slide: DeckSlide,
  { slug, index, total }: { slug: string; index: number; total: number },
): Primitive[] {
  const nodes: Primitive[] = [];
  const text = (
    value: string,
    x: number,
    y: number,
    width: number,
    size: number,
    font: "title" | "body" | "mono" = "body",
    ink: Ink = "foreground",
  ) =>
    nodes.push({
      kind: "text",
      x,
      y,
      width,
      size,
      font,
      ink,
      lines: wrapText(value, width, size, font),
    });
  nodes.push(
    { kind: "rect", x: 0, y: 0, width: 1920, height: 1080, ink: "background" },
    { kind: "image", x: 56, y: 26, width: 54, height: 54, src: logo.url },
    { kind: "rect", x: 56, y: 100, width: 1808, height: 2, ink: "border" },
    { kind: "rect", x: 56, y: 328, width: 1184, height: 575, ink: "panel" },
  );
  text("CodeShift / EP005", 130, 36, 850, 26, "mono", "muted");
  text(slide.section, 1230, 36, 634, 22, "mono", "teal");
  const d = new Draw();
  d.ellipse(0.46, 1.03, 0.25, 0.29, { fill: "panel2", line: "teal" });
  d.ellipse(0.5, 0.96, 0.17, 0.11, { fill: "teal", line: null });
  [1.08, 1.17, 1.26].forEach((y) => {
    d.line([[0.38, y - 0.04], [0.47, y]], { color: "teal" });
    d.line([[0.7, y], [0.79, y - 0.04]], { color: "teal" });
  });
  d.line([[0.585, 1.07], [0.585, 1.29]], { color: "teal" });
  d.icon("bot", "primary", 0.4, 1.49, 0.26);
  d.icon("circle-check", "green", 6.15, 1.49, 0.26);
  nodes.push(...d.nodes);
  text("Spot the Bugs", 128, 138, 1670, 52, "title");
  text(
    "Added AI order summaries. Done in 5 minutes. All tests pass",
    104,
    215,
    1550,
    28,
    "body",
    "muted",
  );
  text(
    "Select ALL the real security issues (pick as many as you want)",
    56,
    267,
    1175,
    27,
    "title",
    "teal",
  );
  text("Illustrative example", 72, 306, 1160, 20, "mono", "muted");
  const { x, y, lineHeight, size } = BUG_CODE_GEOMETRY;
  BUG_CODE.forEach((line, i) => {
    text(String(i + 1).padStart(2, "0"), x, y + i * lineHeight, 40, size, "mono", "muted");
    let cursor = x + 54;
    const tokens = line.match(/\/\/.*|"(?:[^"\\]|\\.)*"|\b(?:function|return)\b|[^"/]+|./g) ?? [];
    tokens.forEach((token) => {
      const ink: Ink = token.startsWith("//")
        ? "muted"
        : token.startsWith('"')
          ? "amber"
          : /^(function|return)$/.test(token)
            ? "violet"
            : "foreground";
      const width = measureText(token, size, "mono");
      if (token.trim())
        nodes.push({
          kind: "text",
          x: cursor,
          y: y + i * lineHeight,
          width: width + 0.1,
          size,
          font: "mono",
          ink,
          lines: [token],
        });
      cursor += width;
    });
  });
  const qrX = 1280,
    qrY = 334,
    qrSize = 156,
    unit = qrSize / pollQr.rows.length;
  nodes.push({ kind: "rect", x: qrX, y: qrY, width: qrSize, height: qrSize, ink: "foreground" });
  pollQr.rows.forEach((row, r) => {
    for (let c = 0; c < row.length; c++)
      if (row[c] === "1")
        nodes.push({
          kind: "rect",
          x: qrX + c * unit,
          y: qrY + r * unit,
          width: unit,
          height: unit,
          ink: "background",
        });
  });
  nodes.push({
    kind: "link",
    x: qrX,
    y: qrY,
    width: qrSize,
    height: qrSize,
    url: pollQr.url,
    label: "Scan to vote at /poll",
  });
  text("Scan. Vote.", 1460, 345, 400, 30, "title", "teal");
  text("Watch the bars move.", 1460, 388, 400, 26, "body");
  text("Results appear live during the show", 1460, 432, 400, 20, "body", "muted");
  BUG_OPTIONS.forEach((option, i) => {
    text(`${option.id.toUpperCase()} / ${option.label}`, 1280, 520 + i * 72, 584, 22, "body");
  });
  text(slide.takeaway ?? BUG_CLOSING, 56, 970, 1808, 23, "body", "teal");
  text("Host results >", 56, 1035, 350, 18, "mono", "muted");
  nodes.push({
    kind: "link",
    x: 56,
    y: 1025,
    width: 350,
    height: 40,
    url: `https://codeshift-podcast.lovable.app/polls/${slug}/results?host=true`,
    label: "Host results",
  });
  text(
    `${String(index).padStart(2, "0")} / ${String(total).padStart(2, "0")}`,
    1640,
    1035,
    224,
    18,
    "mono",
    "muted",
  );
  nodes.push({ kind: "rect", x: 0, y: 1074, width: 1920, height: 6, ink: "primary" });
  return nodes;
}
