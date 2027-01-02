import type { DeckSlide, Ink } from "@/lib/deck-model";
import { STAGES, TOPICS, topicOf, type Scene, type Spot } from "./ep010-draw";

/** The agenda, the topic separators, and topics 1 to 3. */
type Draw = (c: Scene, s: DeckSlide) => void;

/** Seven topics, in order, with their minutes. Each row opens its topic. */
const agenda: Draw = (c, s) => {
  TOPICS.forEach(({ number, name, ink, icon, minutes }, i) => {
    const y = 226 + i * 112;
    const { body, url } = s.entries[i]!;
    c.arrive(
      { dx: -60, dy: 0 },
      () => {
        c.box(56, y, 1808, 100, { fill: ink, alpha: 0.15 });
        c.box(56, y, 110, 100, { fill: ink });
        c.text(String(number), 56, y, 110, 100, {
          size: 60,
          bold: true,
          color: "background",
          align: "center",
        });
        c.icon(icon, 196, y + 26, 48, ink);
        c.text(name, 270, y, 690, 100, { size: 39, bold: true });
        c.text(body, 970, y, 730, 100, { size: 27, color: "muted" });
        c.text(`${minutes} min`, 1700, y, 134, 100, {
          size: 30,
          mono: true,
          color: ink,
          align: "right",
        });
        c.link(url, name, 56, y, 1808, 100);
      },
      i * 0.08,
    );
  });
};

/** Opens a topic: number, name, and what we will discuss. Nothing else. */
const separator: Draw = (c, s) => {
  const { number, name, ink, icon } = topicOf(s.id)!;
  c.box(0, 110, 1920, 796, { fill: ink, alpha: 0.13, r: 0 });
  c.box(0, 110, 24, 796, { fill: ink, r: 0 });
  c.glow(1540, 470, 330, ink, 0.022);
  c.arrive({ dx: 120, dy: 0 }, () => {
    c.disc(1540, 470, 250, { fill: ink });
    c.text(String(number), 1290, 206, 500, 528, {
      size: 400,
      bold: true,
      color: "background",
      align: "center",
    });
  });
  c.badge(icon, 1740, 690, 82, "foreground", true);
  c.text(`Topic ${number} of 7`, 110, 160, 700, 60, { size: 42, mono: true, color: ink });
  const size = name.length > 28 ? 104 : 116;
  c.text(name, 110, 226, 1130, 300, { size, bold: true });
  s.entries.forEach(({ title }, i) =>
    c.arrive(
      { dx: -60, dy: 0 },
      () => {
        const y = 572 + i * 100;
        c.disc(140, y + 42, 16, { fill: ink });
        c.text(title, 190, y, 1060, 84, { size: 50, bold: true });
      },
      0.25 + i * 0.15,
    ),
  );
  // Where we are in the hour.
  const w = (1808 - 6 * 12) / 7;
  TOPICS.forEach((topic, i) => {
    const on = topic.number === number;
    const x = 56 + i * (w + 12);
    c.box(x, 930, w, 74, { fill: on ? topic.ink : "panel", r: 37 });
    c.icon(topic.icon, x + w / 2 - 48, 948, 38, on ? "background" : "dim");
    c.text(String(topic.number), x + w / 2 + 8, 930, 60, 74, {
      size: 34,
      bold: true,
      color: on ? "background" : "dim",
    });
  });
};

/** Nine replays as stops on three stretches of road. */
const EPISODE_ICONS = [
  "graduation-cap",
  "compass",
  "git-pull-request",
  "network",
  "shield-check",
  "truck",
  "scan-eye",
  "users",
  "clipboard-check",
];
const nineEpisodes: Draw = (c, s) => {
  const inks: Ink[] = ["primary", "teal", "violet"];
  const rowY = (row: number) => 292 + row * 222;
  inks.forEach((ink, row) => {
    const y = rowY(row);
    c.at(
      row,
      () => {
        c.line(
          [
            [56, y],
            [1864, y],
          ],
          ink,
          16,
          false,
        );
        if (row)
          c.line(
            [
              [1864, y - 222],
              [1864, y - 72],
              [56, y - 72],
              [56, y],
            ],
            "border",
            4,
            false,
            true,
          );
      },
      "draw",
    );
  });
  s.entries.forEach(({ title, body, url }, i) => {
    const row = Math.floor(i / 3);
    const [episode, name] = title.split(" • ");
    const x = 128 + (i % 3) * 604;
    const y = rowY(row);
    c.at(row, () => {
      c.disc(x, y, 58, { fill: "background" });
      c.badge(EPISODE_ICONS[i]!, x, y, 52, inks[row]!, true);
      c.text(`${episode} >`, x + 72, y - 54, 300, 40, { size: 27, mono: true, color: inks[row]! });
      c.text(body, x + 72, y + 10, 470, 54, { size: 37, bold: true });
      c.text(name!, x + 72, y + 64, 462, 72, { size: 27, color: "muted", top: true });
      c.link(url, title, x - 52, y - 56, 590, 192);
    });
  });
};

const updates: Draw = (c, s) => {
  const credit = s.entries[6]!;
  const icons = ["layout-grid", "bot", "split", "monitor", "shield-check", "sparkles"];
  const inks: Ink[] = ["primary", "teal", "violet", "amber", "rose", "green"];
  c.image(credit.url!, 56, 232, 512, 640);
  c.text("Supplied illustration: @AdamHoltererer >", 56, 874, 520, 36, {
    size: 23,
    color: "muted",
  });
  c.link(credit.url, "2026 model timeline by @AdamHoltererer", 56, 232, 512, 680);
  // Hosts close on Rattle, so it arrives last.
  s.entries.slice(0, 6).forEach(({ title, body, url }, i) => {
    const [month, name] = title.split(" • ");
    const x = 608 + (i % 2) * 636;
    const y = 232 + Math.floor(i / 2) * 228;
    const ink = inks[i]!;
    c.at(name === "Anthropic Rattle" ? 1 : 0, () => {
      c.box(x, y, 620, 212, { fill: ink, alpha: 0.13 });
      c.badge(icons[i]!, x + 66, y + 66, 44, ink, true);
      c.text(month!, x + 130, y + 20, 200, 34, { size: 26, mono: true, color: ink });
      c.text(`${name} >`, x + 130, y + 54, 480, 52, { size: 36, bold: true, nowrap: true });
      c.text(body, x + 28, y + 118, 570, 84, { size: 32, top: true });
      c.link(url, name!, x, y, 620, 212);
    });
  });
};

/** Six stages in a closed loop, with the engineer in the middle. */
const loop: Draw = (c, s) => {
  const [cx, cy, rx, ry] = [960, 556, 520, 232];
  const on = (degrees: number): Spot => [
    cx + rx * Math.cos((degrees * Math.PI) / 180),
    cy + ry * Math.sin((degrees * Math.PI) / 180),
  ];
  const label: [number, number, "left" | "right"][] = [
    [170, 292, "right"],
    [1320, 292, "left"],
    [1590, 502, "left"],
    [1320, 720, "left"],
    [170, 720, "right"],
    [56, 502, "right"],
  ];
  c.glow(cx, cy, 300, "primary");
  c.badge("user", cx, cy - 78, 66, "violet", true);
  c.text("You", cx - 200, cy - 4, 400, 64, { size: 56, bold: true, align: "center" });
  c.text("own the decisions", cx - 220, cy + 58, 440, 50, {
    size: 38,
    bold: true,
    align: "center",
  });
  STAGES.forEach(([name, icon, ink], i) => {
    const angle = -120 + i * 60;
    const arc = (from: number, to: number) =>
      Array.from({ length: 15 }, (_, n) => on(from + ((to - from) * n) / 14));
    // The whole loop at once: it is the map for the next four slides.
    c.arrive(
      "draw",
      () => {
        if (i) c.line(arc(angle - 48, angle - 11), STAGES[i - 1]![2], 8);
        if (i === 5) c.line(arc(angle + 12, angle + 49), ink, 8);
      },
      i * 0.15,
    );
    c.at(0, () => {
      const [x, y] = on(angle);
      const [lx, ly, align] = label[i]!;
      const w = i === 2 || i === 5 ? 274 : 430;
      c.badge(icon, x, y, 62, ink, true);
      c.text(name, lx, ly, w, 56, { size: 44, bold: true, color: ink, align });
      c.text(s.entries[i]!.body, lx, ly + 58, w, 76, { size: 32, align, top: true });
    });
  });
  c.source(s.entries[6]!);
};

/** Who asks, where, and why this example. Everything after it uses the same card. */
const example: Draw = (c, s) => {
  c.glow(400, 540, 300, "violet");
  c.float(() => c.workshop(110, 250, 1.24, "open"));
  c.icon("mouse-pointer-2", 520, 722, 84, "foreground");
  const looks: [string, Ink][] = [
    ["globe", "primary"],
    ["user", "violet"],
    ["route", "teal"],
  ];
  s.entries.slice(0, 3).forEach(({ title, body }, i) =>
    c.at(i, () => {
      const y = 236 + i * 216;
      const [icon, ink] = looks[i]!;
      c.box(770, y, 1094, 196, { fill: ink, alpha: 0.14 });
      c.badge(icon, 866, y + 98, 58, ink, true);
      c.text(title, 960, y + 16, 860, 48, { size: 32, bold: true, color: ink });
      c.text(body, 960, y + 64, 880, 120, { size: 42, bold: true, top: true });
    }),
  );
  c.at(2, () => c.discuss(s.entries[3]!.body, "violet"));
};

type Picture = (c: Scene, x: number) => void;
/** One picture per stage, inside a panel 888 wide, y 410 to 620. */
const PICTURES: Picture[] = [
  // Plan: the same word, two meanings.
  (c, x) =>
    (
      [
        ["Saved", "bookmark", "teal", 8],
        ["Booked", "ticket", "amber", 7],
      ] as [string, string, Ink, number][]
    ).forEach(([label, icon, ink, free], i) => {
      const y = 410 + i * 106;
      c.box(x + 36, y, 816, 94, { fill: "panel", r: 18 });
      c.icon(icon, x + 60, y + 22, 50, ink);
      c.text(label, x + 128, y, 190, 94, { size: 38, bold: true, color: ink });
      c.seats(x + 310, y + 26, 42, free);
      c.text(`${free} left`, x + 738, y, 106, 94, {
        size: 26,
        mono: true,
        color: "muted",
        nowrap: true,
      });
    }),
  // Design: one device, or every device.
  (c, x) =>
    (
      [
        ["Browser", "This device only", "app-window", "dim"],
        ["Database", "All my devices", "database", "teal"],
      ] as [string, string, string, Ink][]
    ).forEach(([label, text, icon, ink], i) => {
      const y = 410 + i * 106;
      c.box(x + 36, y, 816, 94, { fill: i ? "teal" : "panel", alpha: i ? 0.22 : 1, r: 18 });
      c.icon(icon, x + 60, y + 22, 50, ink);
      c.text(label, x + 128, y, 250, 94, {
        size: 38,
        bold: true,
        color: i ? "teal" : "foreground",
      });
      c.text(text, x + 390, y, 340, 94, { size: 33 });
      c.icon(i ? "circle-check" : "circle-x", x + 776, y + 22, 50, i ? "green" : "rose");
    }),
  // Build: one thin task through the whole app.
  (c, x) =>
    (
      [
        ["Button", "bookmark", "violet"],
        ["API", "webhook", "primary"],
        ["Database", "database", "teal"],
      ] as [string, string, Ink][]
    ).forEach(([label, icon, ink], i) => {
      const cx = x + 150 + i * 294;
      if (i)
        c.flow(
          [
            [cx - 216, 486],
            [cx - 82, 486],
          ],
          ink,
          7,
        );
      c.badge(icon, cx, 486, 68, ink, true);
      c.text(label, cx - 140, 566, 280, 50, { size: 36, bold: true, align: "center" });
    }),
  // Test: the result, and what must stay the same.
  (c, x) => {
    c.box(x + 36, 410, 400, 200, { fill: "panel", r: 18 });
    c.text("1", x + 60, 424, 120, 120, { size: 110, bold: true, color: "teal" });
    c.icon("bookmark-check", x + 184, 448, 70, "teal");
    c.text("saved item", x + 60, 548, 350, 50, { size: 32, bold: true });
    c.box(x + 452, 410, 400, 200, { fill: "panel", r: 18 });
    c.text("8", x + 476, 424, 120, 120, { size: 110, bold: true, color: "amber" });
    c.icon("armchair", x + 596, 448, 70, "amber");
    c.text("places, still free", x + 476, 548, 360, 50, { size: 32, bold: true });
  },
  // Deploy: a new laptop runs the app.
  (c, x) => {
    c.badge("folder", x + 130, 486, 62, "rose", true);
    c.badge("terminal", x + 390, 486, 62, "rose", true);
    for (const left of [204, 464])
      c.flow(
        [
          [x + left, 486],
          [x + left + 106, 486],
        ],
        "rose",
        7,
      );
    ["Get the code", "Run one script"].forEach((label, i) =>
      c.text(label, x + i * 260, 562, 260, 50, { size: 30, bold: true, align: "center" }),
    );
    c.laptop(x + 600, 404, 224, 138);
    c.icon("circle-check", x + 676, 436, 72, "green");
    c.text("It works", x + 582, 572, 260, 40, { size: 30, bold: true, align: "center" });
  },
  // Maintain: one question from users, one better label.
  (c, x) => {
    c.box(x + 36, 410, 816, 88, { fill: "panel", r: 24 });
    c.icon("message-circle-question", x + 60, 429, 50, "rose");
    c.text("“I saved it. Is my place booked?”", x + 130, 410, 700, 88, { size: 36, bold: true });
    c.box(x + 36, 524, 270, 84, { fill: "panel", line: "dim", r: 20 });
    c.text("Saved", x + 36, 524, 270, 84, { size: 36, bold: true, color: "dim", align: "center" });
    c.line(
      [
        [x + 322, 566],
        [x + 404, 566],
      ],
      "green",
      7,
    );
    c.box(x + 420, 524, 432, 84, { fill: "green", r: 20 });
    c.text("Saved to your list", x + 420, 524, 432, 84, {
      size: 38,
      bold: true,
      color: "background",
      align: "center",
    });
  },
];

/** Two stages side by side: a picture, what the agent does, and what we decide. */
const pair =
  (first: number): Draw =>
  (c, s) => {
    c.stages([first, first + 1]);
    [0, 1].forEach((n) => {
      const [name, icon, ink] = STAGES[first + n]!;
      const x = 56 + n * 920;
      c.at(n, () => {
        c.box(x, 308, 888, 578, { fill: ink, alpha: 0.12 });
        c.icon(icon, x + 36, 334, 50, ink);
        c.text(name, x + 102, 324, 500, 70, { size: 48, bold: true, color: ink });
        PICTURES[first + n]!(c, x);
        (
          [
            ["Agent", "bot"],
            ["We decide", "user"],
          ] as [string, string][]
        ).forEach(([who, face], row) => {
          const y = 636 + row * 120;
          const mine = row === 1;
          c.box(x + 36, y, 816, 106, { fill: ink, alpha: mine ? 1 : 0.2, r: 18 });
          c.icon(face, x + 58, y + 28, 50, mine ? "background" : ink);
          c.text(who, x + 126, y, 190, 106, {
            size: 30,
            bold: true,
            color: mine ? "background" : ink,
          });
          c.text(s.entries[n * 2 + row]!.body, x + 316, y, 520, 106, {
            size: 35,
            bold: true,
            color: mine ? "background" : "foreground",
          });
        });
      });
    });
    c.at(1, () => c.discuss(s.entries[4]!.body, "violet"));
  };

export const PLAYBOOK_SCENES: Record<string, Draw> = {
  agenda,
  ...Object.fromEntries(TOPICS.map(({ id }) => [`topic-${id}`, separator])),
  "nine-episodes": nineEpisodes,
  "updates-2026": updates,
  "playbook-loop": loop,
  "our-example": example,
  "plan-design": pair(0),
  "build-test": pair(2),
  "deploy-maintain": pair(4),
};
