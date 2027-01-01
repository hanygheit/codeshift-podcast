import { measureText, type DeckSlide, type Ink } from "@/lib/deck-model";
import { along, FACTORY, isometric, type Scene } from "./ep010-draw";

/** Segments 4 and 5: the software factory and the people who work with the customer. */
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

const idea: Draw = (c, s) => {
  c.glow(960, 620, 300, "primary");
  c.text(s.entries[5]!.body, 56, 214, 1808, 92, { size: 34, color: "muted" });
  c.box(56, 324, 700, 56, { fill: "amber", r: 28 });
  c.icon("bookmark", 82, 336, 32, "background");
  c.text("Next request: group saved workshops by topic", 128, 324, 610, 56, {
    size: 27,
    bold: true,
    color: "background",
  });
  const { foot, roof } = machines(c, 156, 612, 0.93, () => 1, 0.03);
  c.at(1, () =>
    s.entries.slice(0, 5).forEach(({ title, body }, i) => {
      const [x, y] = foot(i);
      c.text(title, x - 150, y + 14, 300, 46, {
        size: 34,
        bold: true,
        color: FACTORY[i]![2],
        align: "center",
      });
      c.text(body, x - 140, y + 60, 280, 74, { size: 26, align: "center", top: true });
    }),
  );
  c.at(2, () => {
    const [from, to] = [roof(4), roof(2)];
    c.flow(
      [
        [from[0], from[1] - 8],
        [from[0], 352],
        [to[0], 352],
        [to[0], to[1] - 8],
      ],
      "rose",
      7,
    );
    const x = (from[0] + to[0]) / 2 - 240;
    c.box(x, 324, 480, 56, { fill: "rose", r: 28 });
    c.text("A precise failure goes back in", x, 324, 480, 56, {
      size: 29,
      bold: true,
      color: "background",
      align: "center",
    });
  });
  c.source(s.entries[6]!, 880);
};

/** Before and after, side by side: the list changes, the booking does not. */
const specification: Draw = (c, s) => {
  c.rail(FACTORY, 0);
  s.entries.forEach(({ title, body }, i) =>
    c.at(i, () => {
      const [list, booking] = body.split("\n");
      const x = 56 + i * 916;
      const ink: Ink = i ? "rose" : "teal";
      c.box(x, 320, 892, 570, { fill: ink, alpha: 0.1, line: ink });
      c.badge(i ? "trash-2" : "bookmark", x + 72, 384, 42, ink, true);
      c.text(title, x + 136, 340, 480, 88, { size: 56, bold: true, color: ink });
      (
        [
          [450, "Shortlist", list!, i ? [1, 0] : [0, 1], "bookmark", "teal"],
          [670, "Bookings", booking!, [1, 1], "ticket", "amber"],
        ] as [number, string, string, [number, number], string, Ink][]
      ).forEach(([y, label, rule, counts, icon, color]) => {
        c.box(x + 30, y, 832, 204, { fill: "panel", r: 20 });
        c.text(label, x + 58, y + 10, 300, 44, { size: 27, mono: true, color });
        counts.forEach((count, n) => {
          const left = x + 58 + n * 440;
          c.box(left, y + 58, 336, 78, {
            fill: count ? color : null,
            alpha: 0.22,
            line: count ? color : "dim",
            dash: !count,
            r: 16,
          });
          if (count) c.icon(icon, left + 22, y + 75, 44, color);
          c.text(count ? "Workshop" : "Empty", left + 84, y + 58, 240, 78, {
            size: 32,
            bold: true,
            color: count ? "foreground" : "dim",
          });
        });
        c.line(
          [
            [x + 408, y + 97],
            [x + 484, y + 97],
          ],
          color,
          6,
        );
        c.text(rule, x + 58, y + 142, 780, 54, { size: 29 });
      });
    }),
  );
};

/** The harness as a workbench: one agent, six things it can rely on. */
const environment: Draw = (c, s) => {
  c.rail(FACTORY, 1);
  c.glow(960, 580, 300, "violet");
  const p = isometric(960, 392, 0.95);
  c.block(p, [0, 0, -34], [440, 440, 34], "panel2");
  const inks: Ink[] = ["primary", "teal", "violet", "amber", "rose", "green"];
  const icons = ["folder", "users", "wrench", "play", "flask-conical", "repeat"];
  // Left edge, then right edge, back to front.
  const spots: [number, number][] = [
    [20, 180],
    [20, 330],
    [170, 330],
    [180, 20],
    [330, 20],
    [330, 170],
  ];
  const agent = () => {
    c.block(p, [150, 150, 0], [140, 140, 150], "violet");
    c.faceIcon("bot", (u, v) => p(170 + u * 4.2, 290, 128 - v * 4.4), "background", 6);
  };
  const order = [0, 3, 1, 4, 2, 5];
  order.forEach((i, n) => {
    if (n === 2) agent();
    c.at(i < 3 ? 1 : 2, () => {
      const [x, y] = spots[i]!;
      c.block(p, [x, y, 0], [88, 88, 54], inks[i]!);
      c.faceIcon(icons[i]!, (u, v) => p(x + 14 + u * 2.5, y + 14 + v * 2.5, 54), "background", 5);
    });
  });
  s.entries.slice(0, 6).forEach(({ title, body }, i) => {
    const right = i > 2;
    const x = right ? 1400 : 56;
    const y = 346 + (i % 3) * 172;
    c.at(right ? 2 : 1, () => {
      const [sx, sy] = spots[i]!;
      const end = p(sx + 44, sy + 44, 54);
      c.badge(icons[i]!, right ? x + 42 : 480, y + 62, 42, inks[i]!, true);
      c.text(title, right ? x + 106 : 56, y + 4, 364, 54, {
        size: 36,
        bold: true,
        color: inks[i]!,
        align: right ? "left" : "right",
      });
      c.text(body, right ? x + 106 : 56, y + 58, 364, 76, {
        size: 28,
        align: right ? "left" : "right",
        top: true,
      });
      c.line(
        [
          [right ? x - 8 : 530, y + 62],
          [end[0] + (right ? 60 : -60), end[1]],
        ],
        inks[i]!,
        3,
        false,
        true,
      );
    });
  });
  c.source(s.entries[6]!, 880);
};

/** One thin slice through three layers. Everything beside it stays as it is. */
const execution: Draw = (c, s) => {
  c.rail(FACTORY, 2);
  const layers: [Ink, string][] = [
    ["primary", "app-window"],
    ["teal", "webhook"],
    ["violet", "database"],
  ];
  c.glow(500, 620, 280, "violet");
  for (let i = 2; i >= 0; i--) {
    const p = isometric(500, 330 + i * 166, 1.08, 0.3);
    c.block(p, [0, 0, 0], [380, 380, 26], "panel2");
    c.at(1, () => {
      c.block(p, [150, 0, 26], [92, 380, 22], layers[i]![0]);
      c.faceIcon(layers[i]![1], (u, v) => p(165 + u * 2.6, 290 + v * 2.6, 48), "background", 5);
    });
  }
  s.entries.slice(0, 3).forEach(({ title, body }, i) => {
    const y = 330 + i * 130;
    c.at(1, () => {
      c.box(980, y, 884, 112, { fill: layers[i]![0], alpha: 0.14 });
      c.badge(layers[i]![1], 1046, y + 56, 38, layers[i]![0], true);
      c.text(title, 1110, y, 230, 112, { size: 36, bold: true, color: layers[i]![0] });
      c.text(body, 1340, y, 510, 112, { size: 31 });
    });
  });
  c.at(2, () => {
    const out = s.entries[3]!;
    c.box(980, 734, 884, 156, { fill: null, line: "rose", dash: true });
    c.icon("x", 1020, 786, 52, "rose");
    c.text(out.title, 1110, 744, 700, 52, { size: 34, bold: true, color: "rose" });
    c.text(out.body, 1110, 796, 730, 84, { size: 29, top: true });
  });
};

const evaluation: Draw = (c, s) => {
  c.rail(FACTORY, 3);
  const inks: Ink[] = ["amber", "teal", "rose"];
  ["ticket", "bookmark", "trash-2"].forEach((icon, i) => {
    const x = 56 + i * 611;
    const { title, body } = s.entries[i]!;
    c.box(x, 316, 560, 124, { fill: inks[i]!, alpha: 0.14, r: 62 });
    c.badge(icon, x + 62, 378, 46, inks[i]!, true);
    c.text(title, x + 126, 324, 420, 54, { size: 35, bold: true, color: inks[i]! });
    c.text(body, x + 126, 374, 420, 46, { size: 29 });
    if (i)
      c.line(
        [
          [x - 44, 378],
          [x - 8, 378],
        ],
        "dim",
        5,
      );
  });
  (
    [
      ["Shortlist", "teal", "bookmark", false],
      ["Bookings", "amber", "ticket", true],
    ] as [string, Ink, string, boolean][]
  ).forEach(([label, ink, icon, kept], i) =>
    c.at(1, () => {
      const x = 56 + i * 916;
      const { title, body } = s.entries[3 + i]!;
      c.box(x, 464, 892, 220, { fill: "panel", line: ink });
      c.text(label, x + 36, 478, 300, 42, { size: 27, mono: true, color: ink });
      c.box(x + 36, 528, 330, 128, {
        fill: kept ? ink : null,
        alpha: 0.24,
        line: kept ? ink : "dim",
        dash: !kept,
      });
      c.icon(icon, x + 62, 562, 60, kept ? ink : "dim");
      c.text(kept ? "Workshop" : "Empty", x + 140, 528, 216, 128, {
        size: 34,
        bold: true,
        color: kept ? "foreground" : "dim",
      });
      c.text(title, x + 404, 500, 260, 40, { size: 27, mono: true, color: "green" });
      c.text(body, x + 404, 540, 380, 116, { size: 38, bold: true, top: true });
      c.badge("check", x + 820, 592, 40, "green", true);
    }),
  );
  c.at(2, () => {
    const fail = s.entries[5]!;
    c.box(56, 708, 1808, 152, { fill: "rose", alpha: 0.13 });
    c.text(fail.title, 88, 708, 250, 152, { size: 36, bold: true, color: "rose" });
    const icons = ["message-square-text", "shield-check", "repeat"];
    fail.body.split(/(?<=\.)\s+/).forEach((line, i) => {
      const x = 340 + i * 512;
      c.badge(icons[i]!, x + 40, 784, 36, "rose", true);
      c.text(line, x + 92, 716, 406, 136, { size: 29, bold: true });
    });
  });
  c.source(s.entries[6]!, 872);
};

/** What the team already owns is the foundation. New examples drop in on top. */
const reuse: Draw = (c, s) => {
  c.rail(FACTORY, 4);
  const groups: [string, Ink, string, number, string[]][] = [
    ["Keep", "teal", "What is already in place", 650, ["folder", "database", "terminal", "repeat"]],
    ["New", "amber", "What is different this time", 322, ["tag", "inbox", "ticket"]],
  ];
  groups.forEach(([name, ink, label, y, icons], g) => {
    const items = s.entries.filter((entry) => entry.title === name);
    const w = (1808 - (items.length - 1) * 20) / items.length;
    c.text(label, 56, y, 900, 46, { size: 32, bold: true, color: ink });
    items.forEach(({ body }, i) => {
      const x = 56 + i * (w + 20);
      c.box(x, y + 54, w, 196, { fill: null, line: "dim", dash: true });
      c.at(
        g + 1,
        () => {
          c.box(x, y + 54, w, 196, { fill: "background" });
          c.box(x, y + 54, w, 196, { fill: ink, alpha: g ? 1 : 0.2, line: ink });
          const color: Ink = g ? "background" : ink;
          c.icon(icons[i]!, x + 30, y + 76, 62, color);
          c.text(name.toUpperCase(), x + w - 150, y + 84, 120, 40, {
            size: 26,
            mono: true,
            color,
            align: "right",
          });
          c.text(body, x + 30, y + 150, w - 56, 88, {
            size: 33,
            bold: true,
            color: g ? "background" : "foreground",
          });
        },
        g ? { dx: 0, dy: -120 } : { dx: 0, dy: 60 },
      );
    });
  });
};

const customer: Draw = (c, s) => {
  const [problem, ...roles] = s.entries;
  c.badge("headset", 142, 320, 78, "amber", true);
  c.shape(
    [
      [246, 300],
      [286, 274],
      [286, 326],
    ],
    "amber",
    0.18,
  );
  c.box(284, 226, 1580, 188, { fill: "amber", alpha: 0.18, r: 36 });
  c.text(problem!.title, 328, 240, 1490, 46, { size: 30, color: "muted" });
  c.text(problem!.body, 328, 288, 1490, 110, { size: 62, bold: true });
  c.between(0, 1, () =>
    (
      [
        ["Change the wording", "bookmark-check", "teal"],
        ["Build an AI assistant", "bot", "violet"],
      ] as [string, string, Ink][]
    ).forEach(([option, icon, ink], i) => {
      const x = 56 + i * 916;
      c.box(x, 480, 892, 400, { fill: null, line: ink, dash: true });
      c.badge(icon, x + 446, 612, 84, ink, true);
      c.text(option, x + 40, 720, 812, 110, { size: 54, bold: true, align: "center" });
    }),
  );
  const inks: Ink[] = ["primary", "teal", "violet"];
  const icons = ["handshake", "brain", "flag"];
  c.at(1, () =>
    c.line(
      [
        [351, 480],
        [1569, 480],
      ],
      "border",
      5,
      false,
    ),
  );
  roles.forEach(({ title, body, url }, i) => {
    const x = 56 + i * 611;
    c.at(i + 1, () => {
      const ink = inks[i]!;
      c.box(x, 560, 586, 330, { fill: ink, alpha: 0.13 });
      c.disc(x + 293, 532, 92, { fill: "background" });
      c.badge(icons[i]!, x + 293, 532, 82, ink, true);
      c.text(title + (url ? " >" : ""), x + 24, 622, 538, 104, {
        size: 39,
        bold: true,
        color: ink,
        align: "center",
      });
      c.text(body, x + 40, 732, 506, 140, { size: 32, align: "center", top: true });
      c.link(url, title, x, 560, 586, 330);
    });
  });
};

/** Four steps up, one page at the top. */
const pilot: Draw = (c, s) => {
  const inks: Ink[] = ["primary", "teal", "violet", "amber"];
  const icons = ["eye", "target", "scale", "rocket"];
  const p = along(96, 890, 0, 1);
  for (let i = 3; i >= 0; i--)
    c.at(i, () => c.block(p, [i * 322, 0, 0], [322, 46, 150 + i * 92], inks[i]!));
  s.entries.slice(0, 4).forEach(({ title, body }, i) =>
    c.at(i, () => {
      const x = 74 + i * 319;
      const y = 890 - 150 - i * 92;
      c.icon(icons[i]!, x + 24, y + 26, 54, "background");
      c.text(title, x + 92, y + 24, 210, 58, { size: 36, bold: true, color: "background" });
      c.box(x + 8, y - 176, 286, 146, { fill: "background" });
      c.text(body, x + 12, y - 176, 286, 146, { size: 27 });
    }),
  );
  c.at(4, () => {
    const brief = s.entries[4]!;
    c.box(1426, 236, 438, 650, { fill: "panel", line: "teal" });
    c.box(1426, 236, 438, 120, { fill: "teal" });
    c.icon("file-text", 1452, 268, 56, "background");
    c.text(brief.title.replace("Your o", "O"), 1524, 236, 326, 120, {
      size: 33,
      bold: true,
      color: "background",
    });
    const parts = brief.body.replace(/\.$/, "").split(/, | and /);
    parts.forEach((part, i) => {
      const y = 374 + i * 126;
      c.badge(["user", "lightbulb", "gauge", "circle-check"][i]!, 1486, y + 54, 32, "teal");
      c.text(
        part.replace(/^the /i, "").replace(/^./, (x) => x.toUpperCase()),
        1540,
        y,
        306,
        108,
        {
          size: 33,
          bold: true,
        },
      );
    });
  });
};

const path: Draw = (c, s) => {
  const inks: Ink[] = ["primary", "teal", "violet"];
  const icons = ["graduation-cap", "book-open", "briefcase"];
  const access: [string, string][] = [
    ["lock", "May ask you to sign in"],
    ["globe", "Public"],
    ["globe", "Public"],
  ];
  s.entries.forEach(({ title, body, url }, i) =>
    c.at(i, () => {
      const x = 56 + i * 611;
      const ink = inks[i]!;
      c.box(x, 240, 586, 640, { fill: ink, alpha: 0.13, line: ink });
      c.glow(x + 293, 390, 130, ink, 0.02);
      c.icon(icons[i]!, x + 203, 300, 180, ink);
      c.text(`${title} >`, x + 40, 510, 506, 130, { size: 41, bold: true, align: "center" });
      c.text(body, x + 44, 646, 498, 130, { size: 30, color: "muted", align: "center", top: true });
      const [icon, label] = access[i]!;
      const width = measureText(label, 28, "title") + 100;
      const left = x + 293 - width / 2;
      c.box(left, 796, width, 60, { fill: ink, r: 30 });
      c.icon(icon, left + 24, 809, 34, "background");
      c.text(label, left + 70, 796, width - 84, 60, { size: 28, bold: true, color: "background" });
      c.link(url, title, x, 240, 586, 640);
    }),
  );
};

export const FACTORY_SCENES: Record<string, Draw> = {
  "factory-idea": idea,
  "factory-specification": specification,
  "factory-environment": environment,
  "factory-execution": execution,
  "factory-evaluation": evaluation,
  "factory-reuse": reuse,
  "fde-customer": customer,
  "fde-pilot": pilot,
  "fde-path": path,
};
