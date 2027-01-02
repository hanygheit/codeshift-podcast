import type { DeckSlide, Ink } from "@/lib/deck-model";
import { along, FACTORY, type Scene } from "./ep010-draw";

/** Topics 4 to 6: the software factory, the new roles and the comb. */
type Draw = (c: Scene, s: DeckSlide) => void;

/** Five machines on one belt. The same factory opens the show, smaller. */
export function machines(
  c: Scene,
  ox: number,
  oy: number,
  scale: number,
  step: (i: number) => number,
  tilt = 0.1,
) {
  const p = along(ox, oy, tilt, scale);
  const pitch = 348;
  c.block(p, [0, 40, 0], [1790, 130, 34], "panel2");
  const mid = (from: number, to: number) => [p(from, 105, 36), p(to, 105, 36)];
  c.flow(mid(20, 1770), "teal", 6 * scale + 1);
  const ticket = (x: number, ink: Ink) => {
    c.block(p, [x, 70, 36], [62, 66, 52], ink);
    c.faceIcon("bookmark", (u, v) => p(x + 8 + u * 2, 136, 82 - v * 1.9), "background", 4 * scale);
  };
  ticket(8, "amber");
  FACTORY.forEach(([, icon, ink], i) => {
    const x = 96 + i * pitch;
    c.at(step(i), () => {
      c.block(p, [x, 0, 0], [210, 200, 190], ink);
      c.block(p, [x + 130, 30, 190], [44, 50, 44], ink);
      c.faceIcon(icon, (u, v) => p(x + 45 + u * 5, 200, 166 - v * 5.4), "background", 7 * scale);
      ticket(x + 238, i === 4 ? "green" : "amber");
    });
  });
  return {
    foot: (i: number) => p(96 + i * pitch + 105, 200, 0),
    roof: (i: number) => p(96 + i * pitch + 105, 100, 200),
  };
}

/** What it is on the left, where the idea started on the right, and the line itself above. */
const idea: Draw = (c, s) => {
  c.glow(960, 480, 300, "primary");
  const { foot, roof } = machines(c, 156, 456, 0.93, () => 0, 0.02);
  s.entries.slice(0, 5).forEach(({ title }, i) => {
    const [x, y] = foot(i);
    c.text(title, x - 150, y + 8, 300, 50, {
      size: 36,
      bold: true,
      color: FACTORY[i]![2],
      align: "center",
    });
  });
  const [from, to] = [roof(4), roof(2)];
  c.flow(
    [
      [from[0], from[1] - 6],
      [from[0], 222],
      [to[0], 222],
      [to[0], to[1] - 6],
    ],
    "rose",
    7,
  );
  const looks: [string, Ink][] = [
    ["factory", "amber"],
    ["history", "teal"],
  ];
  s.entries.slice(5, 7).forEach(({ title, body, url }, i) =>
    c.at(i, () => {
      const x = 56 + i * 920;
      const [icon, ink] = looks[i]!;
      c.box(x, 690, 888, 310, { fill: ink, alpha: 0.15 });
      c.badge(icon, x + 84, 768, 50, ink, true);
      c.text(url ? `${title} >` : title, x + 156, 720, 712, 96, {
        size: 44,
        bold: true,
        color: ink,
      });
      c.text(body, x + 40, 834, 812, 150, { size: 38, bold: true, top: true });
      c.link(url, title, x, 690, 888, 310);
    }),
  );
};

/** The claim that starts the argument, then three points to argue about. */
const points: Draw = (c, s) => {
  c.box(56, 226, 800, 656, { fill: "amber", alpha: 0.15, line: "amber" });
  c.text(s.entries[0]!.title, 96, 250, 720, 60, { size: 38, bold: true, color: "amber" });
  s.entries
    .slice(0, 2)
    .forEach(({ body }, i) => c.text(body, 96, 326 + i * 236, 720, 210, { size: 58, bold: true }));
  const source = s.entries[6]!;
  c.icon("book-open", 96, 818, 36, "muted");
  c.text(`${source.title} >`, 146, 810, 660, 52, { size: 29, color: "muted" });
  c.link(source.url, source.title, 56, 800, 800, 82);
  const looks: [string, Ink][] = [
    ["file-text", "primary"],
    ["scan-eye", "violet"],
    ["repeat", "green"],
  ];
  s.entries.slice(2, 5).forEach(({ title, body }, i) =>
    c.at(
      i,
      () => {
        const y = 226 + i * 224;
        const [icon, ink] = looks[i]!;
        c.box(888, y, 976, 208, { fill: ink, alpha: 0.14 });
        c.badge(icon, 980, y + 104, 58, ink, true);
        c.text(title, 1072, y + 28, 770, 80, { size: 44, bold: true, color: ink });
        c.text(body, 1072, y + 110, 770, 70, { size: 38 });
      },
      { dx: 40, dy: 0 },
    ),
  );
  c.at(2, () => c.discuss(s.entries[5]!.body, "amber"));
};

/** The job whose roadmap follows is the large card. */
const roles: Draw = (c, s) => {
  const icons = ["handshake", "pencil-ruler", "activity", "flag", "code"];
  const inks: Ink[] = ["rose", "primary", "violet", "teal", "amber"];
  s.entries.slice(0, 5).forEach(({ title, body, url }, i) => {
    const ink = inks[i]!;
    if (i) {
      const x = 760 + ((i - 1) % 2) * 560;
      const y = 226 + Math.floor((i - 1) / 2) * 306;
      c.box(x, y, 544, 290, { fill: ink, alpha: 0.14 });
      c.badge(icons[i]!, x + 70, y + 72, 44, ink, true);
      c.text(`${title} >`, x + 128, y + 20, 410, 104, { size: 34, bold: true, color: ink });
      c.text(body, x + 30, y + 138, 490, 140, { size: 33, top: true });
      c.link(url, title, x, y, 544, 290);
      return;
    }
    c.box(56, 226, 680, 596, { fill: ink, alpha: 0.14 });
    c.at(1, () => c.box(56, 226, 680, 596, { fill: ink, alpha: 0.12, line: ink, width: 6 }));
    c.badge(icons[i]!, 156, 334, 74, ink, true);
    c.text(`${title} >`, 96, 424, 610, 150, { size: 54, bold: true, color: ink });
    c.text(body, 96, 584, 600, 130, { size: 38, top: true });
    c.link(url, title, 56, 226, 680, 596);
  });
  c.at(1, () => {
    c.box(96, 732, 420, 66, { fill: "rose", r: 33 });
    c.text("Next: its roadmap", 96, 732, 420, 66, {
      size: 34,
      bold: true,
      color: "background",
      align: "center",
    });
  });
  const note = s.entries[5]!;
  c.text(`${note.title}. ${note.body}`, 56, 838, 1808, 50, { size: 27, color: "muted" });
  c.at(1, () => c.discuss(s.entries[6]!.body, "rose"));
};

/** Six steps of one road, then the two places to start. */
const path: Draw = (c, s) => {
  const icons = ["brain", "blocks", "terminal", "puzzle", "handshake", "building-2"];
  const inks: Ink[] = ["primary", "teal", "violet", "amber", "rose", "green"];
  const x = (i: number) => 190 + i * 308;
  c.line(
    [
      [x(0), 338],
      [x(5), 338],
    ],
    "border",
    12,
    false,
  );
  s.entries.slice(0, 6).forEach(({ title, body }, i) => {
    c.disc(x(i), 338, 92, { fill: "background" });
    c.badge(icons[i]!, x(i), 338, 80, inks[i]!, true);
    c.text(`${i + 1}. ${title}`, x(i) - 150, 440, 300, 56, {
      size: 33,
      bold: true,
      color: inks[i]!,
      align: "center",
    });
    c.text(body, x(i) - 138, 498, 276, 90, { size: 31, align: "center", top: true });
  });
  s.entries.slice(6, 8).forEach(({ title, body, url }, i) =>
    c.at(1, () => {
      const left = 56 + i * 920;
      c.box(left, 634, 888, 226, { fill: "rose", alpha: 0.15 });
      c.badge(i ? "book-open" : "graduation-cap", left + 96, 747, 58, "rose", true);
      c.text(`${title} >`, left + 188, 656, 680, 80, { size: 46, bold: true, color: "rose" });
      c.text(body, left + 188, 740, 670, 100, { size: 35, top: true });
      c.link(url, title, left, 634, 888, 226);
    }),
  );
  c.at(1, () => c.discuss(s.entries[8]!.body, "rose"));
};

/** The supplied picture, whole and unedited, beside what to look at. */
const comb: Draw = (c, s) => {
  const [picture, ...notes] = s.entries;
  const height = 776;
  const width = (height * 1600) / 1054;
  const x = 1864 - width;
  c.image(picture!.url!, x, 226, width, height);
  c.link(picture!.url, "The Agentic Software Engineer, full size", x, 226, width, height);
  const looks: [string, Ink][] = [
    ["users", "teal"],
    ["layers", "green"],
    ["message-circle", "amber"],
  ];
  notes.forEach(({ title, body }, i) => {
    const y = 226 + i * 262;
    const [icon, ink] = looks[i]!;
    c.box(56, y, x - 84, 252, { fill: ink, alpha: i === 2 ? 1 : 0.15 });
    const color: Ink = i === 2 ? "background" : ink;
    c.icon(icon, 86, y + 26, 52, color);
    c.text(title, 156, y + 20, x - 200, 64, { size: 40, bold: true, color });
    c.text(body, 86, y + 94, x - 140, 146, {
      size: 40,
      bold: true,
      top: true,
      color: i === 2 ? "background" : "foreground",
    });
  });
};

export const FACTORY_SCENES: Record<string, Draw> = {
  "factory-idea": idea,
  "factory-points": points,
  "new-roles": roles,
  "fde-path": path,
  "comb-shaped": comb,
};
