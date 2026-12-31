import pollQr from "@/assets/live-poll-qr.json";
import logo from "@/assets/codeshift-logo.png.asset.json";
import { wrapText, type DeckSlide, type Primitive } from "@/lib/deck-model";

export function livePollSlideNodes(
  slide: DeckSlide,
  {
    episodeLabel,
    slug,
    highlight,
    index,
    total,
    resultsPanel,
  }: {
    episodeLabel: string;
    slug: string;
    highlight?: number;
    index: number;
    total: number;
    resultsPanel?: boolean;
  },
): Primitive[] {
  if (resultsPanel)
    return livePollWithResults(slide, { episodeLabel, slug, highlight, index, total });
  const nodes: Primitive[] = [
    { kind: "rect", x: 0, y: 0, width: 1920, height: 1080, ink: "background" },
    { kind: "image", x: 56, y: 26, width: 54, height: 54, src: logo.url },
    {
      kind: "text",
      x: 130,
      y: 36,
      width: 850,
      size: 26,
      font: "mono",
      ink: "muted",
      lines: [episodeLabel],
    },
    {
      kind: "text",
      x: 1230,
      y: 36,
      width: 634,
      size: 26,
      font: "mono",
      ink: "teal",
      lines: ["LIVE AUDIENCE POLL"],
    },
    { kind: "rect", x: 56, y: 100, width: 1808, height: 2, ink: "border" },
    {
      kind: "text",
      x: 56,
      y: 142,
      width: 1240,
      size: 54,
      font: "title",
      ink: "foreground",
      lines: wrapText(slide.title, 1240, 54, "title"),
    },
    {
      kind: "text",
      x: 56,
      y: 290,
      width: 1190,
      size: 42,
      font: "title",
      ink: "teal",
      lines: wrapText(slide.subtitle ?? "", 1190, 42, "title"),
    },
  ];
  slide.entries.forEach((entry, index) => {
    const y = 420 + index * 128;
    nodes.push(
      { kind: "rect", x: 56, y, width: 1120, height: 1, ink: "border" },
      {
        kind: "text",
        x: 56,
        y: y + 14,
        width: 1120,
        size: 32,
        font: "title",
        ink: index === highlight ? "teal" : "foreground",
        lines: wrapText(entry.title, 1120, 32, "title"),
      },
      {
        kind: "text",
        x: 56,
        y: y + 60,
        width: 1120,
        size: 25,
        font: "body",
        ink: "muted",
        lines: wrapText(entry.body, 1120, 25, "body"),
      },
    );
  });
  const qrSize = 440;
  const qrX = 1376;
  const qrY = 374;
  const unit = qrSize / pollQr.rows.length;
  nodes.push({ kind: "rect", x: qrX, y: qrY, width: qrSize, height: qrSize, ink: "qr-background" });
  pollQr.rows.forEach((row, r) => {
    for (let c = 0; c < row.length; c++)
      if (row[c] === "1")
        nodes.push({
          kind: "rect",
          x: qrX + c * unit,
          y: qrY + r * unit,
          width: unit,
          height: unit,
          ink: "qr-foreground",
        });
  });
  nodes.push(
    {
      kind: "text",
      x: 1360,
      y: 838,
      width: 472,
      size: 30,
      font: "title",
      ink: "teal",
      lines: ["Scan to Vote Live"],
    },
    {
      kind: "link",
      x: qrX,
      y: qrY,
      width: qrSize,
      height: qrSize,
      url: pollQr.url,
      label: "Scan to Vote Live",
    },
    {
      kind: "text",
      x: 56,
      y: 908,
      width: 1120,
      size: 34,
      font: "title",
      ink: "teal",
      lines: ["Scan. Vote. Let's Discuss."],
    },
    {
      kind: "text",
      x: 56,
      y: 1002,
      width: 1120,
      size: 24,
      font: "mono",
      ink: "muted",
      lines: ["Host results →"],
    },
    {
      kind: "link",
      x: 56,
      y: 990,
      width: 350,
      height: 48,
      url: `https://codeshift-podcast.lovable.app/polls/${slug}/results?host=true`,
      label: "Host results",
    },
    {
      kind: "text",
      x: 56,
      y: 1050,
      width: 1200,
      size: 18,
      font: "mono",
      ink: "muted",
      lines: ["Think Beyond the Code."],
    },
    {
      kind: "text",
      x: 1640,
      y: 1050,
      width: 224,
      size: 18,
      font: "mono",
      ink: "muted",
      lines: [`${String(index).padStart(2, "0")} / ${String(total).padStart(2, "0")}`],
    },
    { kind: "rect", x: 0, y: 1074, width: 1920, height: 6, ink: "primary" },
  );
  return nodes;
}

function livePollWithResults(
  slide: DeckSlide,
  options: {
    episodeLabel: string;
    slug: string;
    highlight: number | undefined;
    index: number;
    total: number;
  },
): Primitive[] {
  const nodes: Primitive[] = [];
  const rect = (
    x: number,
    y: number,
    width: number,
    height: number,
    ink: "background" | "panel" | "foreground" | "border" | "primary",
  ) => nodes.push({ kind: "rect", x, y, width, height, ink });
  const text = (
    value: string,
    x: number,
    y: number,
    width: number,
    size: number,
    font: "title" | "body" | "mono",
    ink: "foreground" | "muted" | "teal",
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
  rect(0, 0, 1920, 1080, "background");
  nodes.push({ kind: "image", x: 56, y: 26, width: 54, height: 54, src: logo.url });
  text(options.episodeLabel, 130, 36, 850, 26, "mono", "muted");
  text(slide.section, 1230, 36, 634, 22, "mono", "teal");
  rect(56, 100, 1808, 2, "border");
  text(slide.title, 56, 140, 1808, 52, "title", "foreground");
  text(slide.subtitle ?? "", 56, 230, 1808, 34, "title", "teal");
  slide.entries.forEach((entry, i) => {
    const y = 340 + i * 135;
    rect(56, y, 720, 1, "border");
    text(
      entry.title,
      56,
      y + 15,
      720,
      30,
      "title",
      i === options.highlight ? "teal" : "foreground",
    );
    text(entry.body, 56, y + 58, 720, 25, "body", "muted");
  });
  rect(810, 330, 570, 560, "panel");
  text("Live results", 842, 354, 500, 33, "title", "teal");
  text("Results appear live during the show", 842, 420, 500, 25, "body", "muted");
  const x = 1450,
    y = 360,
    size = 365,
    unit = size / pollQr.rows.length;
  rect(x, y, size, size, "foreground");
  pollQr.rows.forEach((row, r) => {
    for (let c = 0; c < row.length; c++)
      if (row[c] === "1") rect(x + c * unit, y + r * unit, unit, unit, "background");
  });
  nodes.push({
    kind: "link",
    x,
    y,
    width: size,
    height: size,
    url: pollQr.url,
    label: "Scan to vote",
  });
  text("Scan to Vote Live", 1450, 755, 365, 28, "title", "teal");
  text("Scan. Vote. Let's Discuss.", 56, 920, 720, 32, "title", "teal");
  text("Host results →", 56, 1002, 720, 24, "mono", "muted");
  nodes.push({
    kind: "link",
    x: 56,
    y: 990,
    width: 350,
    height: 48,
    url: `https://codeshift-podcast.lovable.app/polls/${options.slug}/results?host=true`,
    label: "Host results",
  });
  text("Think Beyond the Code.", 56, 1050, 1200, 18, "mono", "muted");
  text(
    `${String(options.index).padStart(2, "0")} / ${String(options.total).padStart(2, "0")}`,
    1640,
    1050,
    224,
    18,
    "mono",
    "muted",
  );
  rect(0, 1074, 1920, 6, "primary");
  return nodes;
}
