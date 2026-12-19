import { Draw } from "@/lib/deck-draw";
import { wrapText, type DeckSlide, type Primitive } from "@/lib/deck-model";

export function ep008PresentationNodes(slide: DeckSlide): Primitive[] {
  if (!slide.pollId) return slide.nodes;
  const d = new Draw();
  const titleLines = wrapText(slide.title, 1808, 56, "title").length;
  let y = (190 + titleLines * 56 * 1.3 + 32) / 144;
  d.text("LIVE AUDIENCE POLL", { x: 0.4, y, w: 8, h: 0.3, size: 12, mono: true, color: "teal" });
  y += 0.4;
  y += d.text(slide.subtitle ?? "", { x: 0.4, y, w: 8, h: 0.85, size: 19, bold: true }) + 0.18;
  const gap = 0.1;
  const height = Math.min(
    0.65,
    (6.7 - y - gap * (slide.entries.length - 1)) / slide.entries.length,
  );
  slide.entries.forEach((entry, i) => {
    const top = y + i * (height + gap);
    d.box(0.4, top, 8, height, { fill: "panel", line: "border" });
    d.text(entry.title, {
      x: 0.6,
      y: top,
      w: 7.6,
      h: height,
      size: 15,
      bold: true,
      valign: "middle",
    });
  });
  const url = `https://codeshift-podcast.lovable.app/vote/ep008/${slide.pollId}`;
  d.box(8.8, 1.75, 4.1, 4.95, { fill: "panel", line: "border" });
  d.text("VOTE ON YOUR PHONE", {
    x: 9.05,
    y: 2.05,
    w: 3.6,
    h: 0.3,
    size: 12,
    mono: true,
    color: "teal",
  });
  d.text("The live slide shows the QR code and host controls here.", {
    x: 9.05,
    y: 2.55,
    w: 3.6,
    h: 0.9,
    size: 15,
  });
  d.text(`/vote/ep008/${slide.pollId}`, {
    x: 9.05,
    y: 3.7,
    w: 3.6,
    h: 0.8,
    size: 12,
    mono: true,
    color: "teal",
  });
  d.link(url, `Vote: ${slide.title}`, 8.8, 1.75, 4.1, 4.95);
  return [...slide.nodes, ...d.nodes];
}
