import type { DeckSlide, Ink } from "@/lib/deck-model";
import { STAGES, type Scene, type Spot } from "./ep010-draw";

/** Segments 1 to 3: the recap, 2026, and one request through the six SDLC stages. */
type Draw = (c: Scene, s: DeckSlide) => void;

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
      c.text(name!, x + 72, y + 12, 458, 46, { size: 30, bold: true });
      c.text(body, x + 72, y + 58, 462, 78, { size: 26, color: "muted", top: true });
      c.link(url, title, x - 52, y - 56, 590, 192);
    });
  });
};

const oneRequest: Draw = (c, s) => {
  const [request, question, rule] = s.entries;
  c.glow(470, 570, 340, "violet");
  c.float(() => c.workshop(200, 290, 1.25, "open"));
  c.icon("mouse-pointer-2", 620, 762, 84, "foreground");
  c.icon("message-square-text", 880, 262, 64, "violet");
  c.text(request!.title, 880, 330, 980, 190, { size: 76, bold: true, top: true });
  c.text(request!.body, 880, 536, 980, 46, { size: 30, color: "muted" });
  c.at(1, () =>
    c.text(question!.title, 880, 604, 980, 64, { size: 46, bold: true, color: "teal" }),
  );
  c.at(2, () => {
    const [saved, booked] = rule!.title.split(" is not ");
    c.box(880, 700, 420, 150, { fill: "teal", alpha: 0.16, line: "teal" });
    c.icon("bookmark-check", 916, 738, 74, "teal");
    c.text(saved!, 1014, 700, 270, 150, { size: 54, bold: true, color: "teal" });
    c.text("is not", 1306, 700, 132, 150, { size: 34, bold: true, align: "center" });
    c.box(1444, 700, 420, 150, { fill: "amber", alpha: 0.16, line: "amber" });
    c.icon("ticket", 1480, 738, 74, "amber");
    c.text(booked!, 1578, 700, 270, 150, { size: 54, bold: true, color: "amber" });
  });
};

const updates: Draw = (c, s) => {
  const contract = s.entries[6]!;
  const credit = s.entries[7]!;
  const icons = ["layout-grid", "bot", "split", "monitor", "shield-check", "sparkles"];
  const inks: Ink[] = ["primary", "teal", "violet", "amber", "rose", "green"];
  c.image(credit.url!, 56, 232, 512, 640);
  c.text("Supplied illustration: @AdamHoltererer >", 56, 874, 520, 36, {
    size: 23,
    color: "muted",
  });
  c.link(credit.url, "2026 model timeline by @AdamHoltererer", 56, 232, 512, 680);
  // Hosts close on Rattle, so it arrives last with our own contract.
  const order = [0, 1, 2, 3, 5, 4];
  s.entries.slice(0, 6).forEach(({ title, body, url }, i) => {
    const [month, name] = title.split(" • ");
    const x = 608 + (i % 2) * 636;
    const y = 232 + Math.floor(i / 2) * 210;
    const h = i > 3 ? 236 : 196;
    const ink = inks[i]!;
    c.at(order[i]!, () => {
      c.box(x, y, 620, h, { fill: ink, alpha: 0.12 });
      c.badge(icons[i]!, x + 64, y + 64, 42, ink, true);
      c.text(month!, x + 124, y + 20, 200, 34, { size: 26, mono: true, color: ink });
      c.text(`${name} >`, x + 124, y + 54, 480, 50, { size: 35, bold: true, nowrap: true });
      const rattle = name === "Anthropic Rattle";
      c.text(body, x + 28, y + 110, 570, rattle ? 60 : 76, { size: rattle ? 25 : 29, top: true });
      if (rattle)
        c.text(`${contract.title}: ${contract.body.toLowerCase()}`, x + 28, y + 172, 570, 58, {
          size: 24,
          bold: true,
          color: ink,
        });
      c.link(url, name!, x, y, 620, h);
    });
  });
};

/** Closed loop around the workshop card. Each arc is drawn as its stage is named. */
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
  c.workshop(cx - 184, cy - 166, 0.8, "open");
  STAGES.forEach(([name, icon, ink], i) => {
    const angle = -120 + i * 60;
    const arc = (from: number, to: number) =>
      Array.from({ length: 15 }, (_, n) => on(from + ((to - from) * n) / 14));
    c.at(
      i,
      () => {
        if (i) c.line(arc(angle - 48, angle - 11), STAGES[i - 1]![2], 8);
        if (i === 5) c.line(arc(angle + 12, angle + 49), ink, 8);
      },
      "draw",
    );
    c.at(i, () => {
      const [x, y] = on(angle);
      const [lx, ly, align] = label[i]!;
      const w = i === 2 || i === 5 ? 274 : 430;
      c.badge(icon, x, y, 62, ink, true);
      c.text(name, lx, ly, w, 56, { size: 44, bold: true, color: ink, align });
      c.text(s.entries[i]!.body, lx, ly + 58, w, 76, { size: 29, align, top: true });
    });
  });
  c.source(s.entries[6]!);
};

type Picture = (c: Scene, entries: DeckSlide["entries"]) => void;
/** One picture per stage, inside x 56–1864 and y 430–896. Every build ends by step 2 or 3. */
const PICTURES: Record<string, Picture> = {
  "stage-plan": (c, entries) => {
    c.box(56, 530, 430, 250, { fill: "primary", alpha: 0.2, line: "primary", r: 40 });
    c.shape(
      [
        [486, 622],
        [540, 655],
        [486, 688],
      ],
      "primary",
    );
    c.text("“Save”", 56, 530, 430, 250, { size: 104, bold: true, align: "center" });
    c.between(0, 1, () =>
      ["On a list?", "A place booked?"].forEach((question, i) => {
        c.box(690, 430 + i * 238, 1174, 224, { fill: null, line: "dim", dash: true });
        c.text(question, 690, 430 + i * 238, 1174, 224, {
          size: 64,
          bold: true,
          color: "muted",
          align: "center",
        });
      }),
    );
    entries.forEach(({ title, body }, i) => {
      const ink: Ink = i ? "amber" : "teal";
      const y = 430 + i * 238;
      const [meaning, places] = body.split("\n");
      c.at(1, () =>
        c.flow(
          [
            [556, 655],
            [620, 655],
            [620, y + 112],
            [676, y + 112],
          ],
          ink,
        ),
      );
      c.at(1, () => {
        c.box(690, y, 1174, 224, { fill: ink, alpha: 0.13, line: ink });
        c.badge(i ? "ticket" : "bookmark", 790, y + 112, 68, ink, true);
        c.text(title, 892, y + 22, 420, 66, { size: 52, bold: true, color: ink });
        c.text(meaning!, 892, y + 90, 900, 46, { size: 33 });
        c.seats(892, y + 146, 54, i ? 7 : 8);
        c.text(places!.replace(", ", "\n"), 1450, y + 140, 390, 70, { size: 26, color: "muted" });
      });
    });
    c.at(2, () => {
      c.box(1412, 446, 430, 62, { fill: "teal", r: 31 });
      c.icon("check", 1434, 457, 40, "background");
      c.text("What the learner means", 1486, 446, 346, 62, {
        size: 25,
        bold: true,
        color: "background",
      });
    });
  },
  "stage-design": (c, entries) => {
    const choices = entries.slice(4);
    c.between(0, 1, () => {
      c.icon("laptop", 320, 440, 320, "foreground");
      c.icon("bookmark", 430, 500, 100, "teal");
      c.icon("smartphone", 1290, 446, 300, "foreground");
      c.icon("message-circle-question", 1385, 530, 110, "rose");
      c.line(
        [
          [690, 600],
          [1290, 600],
        ],
        "teal",
        6,
        true,
        true,
      );
      c.text("Saved on the laptop. Is it on the phone?", 56, 780, 1808, 90, {
        size: 52,
        bold: true,
        align: "center",
      });
    });
    choices.forEach(({ title, body }, i) => {
      const y = 430 + i * 238;
      const ink: Ink = i ? "green" : "dim";
      c.at(1, () => {
        c.box(56, y, 850, 224, { fill: i ? "green" : "panel", alpha: i ? 0.12 : 1, line: ink });
        c.text(title, 92, y + 14, 560, 50, { size: 36, bold: true, color: i ? "green" : "muted" });
        c.text(body, 92, y + 168, 780, 46, { size: 28 });
        c.icon("laptop", 96, y + 66, 96, "foreground");
        c.icon("bookmark", 126, y + 80, 36, "teal");
        c.icon("smartphone", 748, y + 68, 90, "foreground");
        c.icon(i ? "bookmark" : "message-circle-question", 776, y + 92, 34, i ? "teal" : "rose");
        if (i) {
          c.badge("database", 462, y + 114, 46, "green", true);
          c.flow(
            [
              [206, y + 114],
              [404, y + 114],
            ],
            "green",
          );
          c.flow(
            [
              [520, y + 114],
              [738, y + 114],
            ],
            "green",
          );
        } else {
          c.line(
            [
              [206, y + 114],
              [420, y + 114],
            ],
            "dim",
            4,
            false,
            true,
          );
          c.icon("x", 430, y + 82, 64, "rose");
          c.line(
            [
              [504, y + 114],
              [738, y + 114],
            ],
            "dim",
            4,
            false,
            true,
          );
        }
      });
    });
    c.at(2, () => {
      c.box(650, 684, 232, 50, { fill: "green", r: 25 });
      c.text("Our choice", 650, 684, 232, 50, {
        size: 26,
        bold: true,
        color: "background",
        align: "center",
      });
      const spots: [number, number, number, Ink, string][] = [
        [960, 560, 236, "primary", "user"],
        [1248, 440, 336, "teal", "bookmark"],
        [1248, 690, 336, "amber", "ticket"],
        [1636, 560, 228, "primary", "calendar-days"],
      ];
      for (const y of [535, 785]) {
        c.line(
          [
            [1196, 650],
            [1222, 650],
            [1222, y],
            [1244, y],
          ],
          "dim",
        );
        c.line(
          [
            [1636, 650],
            [1610, 650],
            [1610, y],
            [1588, y],
          ],
          "dim",
        );
      }
      entries.slice(0, 4).forEach(({ title, body }, i) => {
        const [x, y, w, ink, icon] = spots[i]!;
        c.box(x, y, w, 190, { fill: "panel", line: ink });
        c.box(x, y, w, 68, { fill: ink });
        c.icon(icon, x + 18, y + 15, 38, "background");
        c.text(title, x + 66, y, w - 76, 68, { size: 31, bold: true, color: "background" });
        c.text(body, x + 20, y + 78, w - 36, 104, { size: 27 });
      });
    });
  },
  "stage-build": (c, entries) => {
    const inks: Ink[] = ["violet", "primary", "teal", "amber"];
    const icons = ["bookmark", "webhook", "database", "refresh-cw"];
    entries.forEach(({ title, body }, i) => {
      const x = 262 + i * 466;
      if (i)
        c.between(0, Math.min(i, 2), () => {
          c.disc(x, 520, 84, { fill: null, line: "dim", dash: true });
          c.icon(icons[i]!, x - 46, 474, 92, "dim");
        });
      c.at(Math.min(i, 2), () => {
        if (i)
          c.flow(
            [
              [x - 366, 520],
              [x - 102, 520],
            ],
            inks[i]!,
            7,
          );
        c.badge(icons[i]!, x, 520, 84, inks[i]!, true);
        c.text(title, x - 210, 614, 420, 50, {
          size: 36,
          bold: true,
          color: inks[i]!,
          align: "center",
        });
        c.text(body, x - 200, 664, 400, 72, { size: 27, align: "center", top: true });
      });
    });
    c.disc(340, 452, 34, { fill: "rose" });
    c.text("x2", 306, 418, 68, 68, { size: 30, bold: true, color: "background", align: "center" });
    c.at(3, () =>
      (
        [
          ["2", "taps on Save", "rose"],
          ["1", "saved item", "teal"],
          ["8", "places, same as before", "primary"],
        ] as [string, string, Ink][]
      ).forEach(([number, label, ink], i) => {
        const x = 56 + i * 611;
        c.box(x, 756, 586, 140, { fill: ink, alpha: 0.14 });
        c.text(number, x + 30, 756, 110, 140, { size: 116, bold: true, color: ink });
        c.text(label, x + 156, 756, 410, 140, { size: 38, bold: true });
      }),
    );
  },
  "stage-test": (c, entries) => {
    entries.forEach(({ title, body }, i) => {
      const x = 56 + i * 611;
      c.box(x, 426, 586, 172, { fill: "amber", alpha: 0.12 });
      c.text(title, x + 30, 436, 300, 50, { size: 36, bold: true, color: "amber" });
      c.text(body, x + 30, 486, 530, 104, { size: 29 });
      if (i)
        c.line(
          [
            [x - 24, 512],
            [x - 2, 512],
          ],
          "amber",
        );
    });
    c.between(0, 1, () => {
      c.box(56, 620, 1808, 276, { fill: null, line: "dim", dash: true });
      c.text("The screen says “Saved”. Is that enough?", 56, 620, 1808, 276, {
        size: 60,
        bold: true,
        color: "muted",
        align: "center",
      });
    });
    c.at(1, () => {
      c.box(56, 620, 740, 276, { fill: "green", alpha: 0.13, line: "green" });
      c.text("Check the result", 92, 638, 640, 50, { size: 36, bold: true });
      c.icon("bookmark-check", 92, 716, 104, "teal");
      c.text("1 saved item", 220, 704, 330, 128, { size: 42, bold: true });
      c.badge("check", 700, 768, 52, "green", true);
      c.text("Looks done", 92, 836, 500, 44, { size: 28, color: "muted" });
    });
    c.at(2, () => {
      c.box(820, 620, 1044, 276, { fill: "rose", alpha: 0.13, line: "rose" });
      c.text("Check the side effects", 856, 638, 700, 50, { size: 36, bold: true });
      c.seats(856, 716, 84, 7);
      c.badge("x", 1780, 768, 52, "rose", true);
      c.text(
        "Expected 8 places, found 7. Saving took a place, and the first check missed it.",
        856,
        826,
        960,
        54,
        {
          size: 28,
          color: "muted",
        },
      );
    });
  },
  "stage-deploy": (c, entries) => {
    c.box(56, 426, 900, 470, { fill: "panel", line: "border", r: 26 });
    c.box(56, 426, 900, 62, { fill: "panel2", r: 26 });
    (["rose", "amber", "green"] as Ink[]).forEach((ink, i) =>
      c.disc(96 + i * 34, 457, 10, { fill: ink }),
    );
    c.icon("terminal", 890, 438, 38, "muted");
    const icons = ["folder", "terminal", "database", "calendar-days", "app-window"];
    entries.forEach(({ title, body }, i) =>
      c.at(Math.ceil((i + 1) / 2), () => {
        const y = 504 + i * 76;
        c.icon(icons[i]!, 96, y + 12, 44, "rose");
        c.text(`${title}. ${body}`, 166, y, 660, 68, { size: 35, bold: true });
        c.icon("circle-check", 876, y + 12, 44, "green");
      }),
    );
    c.text("A colleague’s laptop, day one", 1040, 424, 780, 44, {
      size: 30,
      bold: true,
      color: "muted",
      align: "center",
    });
    c.laptop(1090, 480, 680, 380);
    c.between(0, 3, () =>
      c.text("Nothing here yet", 1090, 480, 680, 380, { size: 36, color: "dim", align: "center" }),
    );
    c.at(3, () => {
      c.box(1112, 502, 636, 50, { fill: "rose", alpha: 0.3, r: 12 });
      c.text("Workshop Finder", 1134, 502, 500, 50, { size: 26, bold: true });
      (["violet", "teal", "amber"] as Ink[]).forEach((ink, i) => {
        const x = 1112 + i * 217;
        c.box(x, 568, 202, 270, { fill: "panel2", r: 16 });
        c.box(x + 12, 580, 178, 96, { fill: ink, alpha: 0.35, r: 12 });
        c.icon(["bot", "code", "database"][i]!, x + 74, 602, 54, ink);
        c.seats(x + 14, 696, 34, 4, "teal", 4);
        c.box(x + 12, 760, 178, 60, { fill: "teal", r: 14 });
        c.icon("bookmark", x + 84, 773, 34, "background");
      });
    });
  },
  "stage-maintain": (c, entries) => {
    const x = (i: number) => 56 + i * 462;
    const ink: Ink[] = ["rose", "green", "primary", "amber"];
    entries.forEach(({ title, body }, i) =>
      c.at(i, () => {
        if (i)
          c.flow(
            [
              [x(i) - 34, 590],
              [x(i) - 4, 590],
            ],
            ink[i]!,
          );
        c.box(x(i), 426, 422, 450, { fill: ink[i]!, alpha: 0.12 });
        c.text(title, x(i) + 30, 694, 372, 50, { size: 36, bold: true, color: ink[i]! });
        c.text(body, x(i) + 30, 748, 372, 116, { size: 29, top: true });
      }),
    );
    c.box(86, 464, 362, 184, { fill: "panel2", line: "rose", r: 30 });
    c.shape(
      [
        [130, 646],
        [180, 646],
        [130, 682],
      ],
      "panel2",
    );
    c.text("I saved the workshop. Is my place booked?", 112, 464, 316, 184, {
      size: 35,
      bold: true,
    });
    c.at(1, () => {
      c.box(x(1) + 30, 462, 250, 72, { fill: "panel2", r: 20 });
      c.icon("bookmark", x(1) + 48, 480, 36, "dim");
      c.text("Saved", x(1) + 98, 462, 170, 72, { size: 31, bold: true, color: "dim" });
      c.line(
        [
          [x(1) + 211, 542],
          [x(1) + 211, 584],
        ],
        "green",
      );
      c.box(x(1) + 30, 594, 362, 84, { fill: "green", r: 20 });
      c.icon("bookmark-check", x(1) + 48, 616, 40, "background");
      c.text("Saved to your list", x(1) + 98, 594, 284, 84, {
        size: 31,
        bold: true,
        color: "background",
      });
    });
    c.at(2, () => {
      for (const [row, label, count] of [
        [0, "Before", 5],
        [1, "After", 0],
      ] as const) {
        const y = 462 + row * 112;
        c.text(label, x(2) + 30, y, 150, 36, { size: 26, mono: true, color: "primary" });
        for (let n = 0; n < count; n++)
          c.icon("message-circle-question", x(2) + 30 + n * 72, y + 38, 58, "rose");
        if (!count) c.text("?", x(2) + 30, y + 30, 100, 84, { size: 76, bold: true });
      }
    });
    c.at(3, () => c.badge("clipboard-list", x(3) + 211, 566, 82, "amber", true));
    c.at(
      3,
      () =>
        c.line(
          [
            [x(3) + 211, 880],
            [x(3) + 211, 902],
            [26, 902],
            [26, 254],
            [46, 254],
          ],
          "amber",
          6,
        ),
      "draw",
    );
  },
};

const stage: Draw = (c, s) => {
  const current = STAGES.findIndex(([name]) => s.id === `stage-${name.toLowerCase()}`);
  const [ask, , ...picture] = s.entries;
  c.rail(STAGES, current);
  c.ask(ask!.title, ask!.body, STAGES[current]![2]);
  PICTURES[s.id]!(c, picture);
};

export const PLAYBOOK_SCENES: Record<string, Draw> = {
  "nine-episodes": nineEpisodes,
  "one-request": oneRequest,
  "updates-2026": updates,
  "playbook-loop": loop,
  ...Object.fromEntries(STAGES.map(([name]) => [`stage-${name.toLowerCase()}`, stage])),
};
