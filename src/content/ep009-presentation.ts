import { Draw } from "@/lib/deck-draw";
import { wrapText, type DeckSlide, type Primitive } from "@/lib/deck-model";

export function ep009PresentationNodes(slide: DeckSlide): Primitive[] {
  if (!slide.pollId) return slide.nodes;
  const d = new Draw();
  const titleLines = wrapText(slide.title, 1808, 56, "title").length;
  let y = (190 + titleLines * 56 * 1.3 + 32) / 144;
  d.text("LIVE AUDIENCE POLL", {
    x: 0.4,
    y,
    w: 7.8,
    h: 0.3,
    size: 12,
    mono: true,
    color: "teal",
  });
  y += 0.4;
  y +=
    d.text(slide.subtitle ?? "", {
      x: 0.4,
      y,
      w: 7.8,
      h: 0.85,
      size: 19,
      bold: true,
    }) + 0.18;
  const gap = 0.1;
  const height = Math.min(
    0.65,
    (6.2 - y - gap * (slide.entries.length - 1)) / slide.entries.length,
  );
  slide.entries.forEach((entry, i) => {
    const top = y + i * (height + gap);
    d.box(0.4, top, 7.8, height, { fill: "panel", line: "border" });
    d.text(entry.title, {
      x: 0.6,
      y: top,
      w: 7.4,
      h: height,
      size: 15,
      bold: true,
      valign: "middle",
    });
  });
  const url = `https://codeshift-podcast.lovable.app/vote/ep009/${slide.pollId}`;
  d.text(`Vote at codeshift-podcast.lovable.app/vote/ep009/${slide.pollId}`, {
    x: 0.4,
    y: 6.35,
    w: 7.8,
    h: 0.3,
    size: 10,
    mono: true,
    color: "teal",
  });
  d.link(url, `Vote: ${slide.title}`, 0.4, 6.35, 7.8, 0.3);
  return [...slide.nodes, ...d.nodes];
}
