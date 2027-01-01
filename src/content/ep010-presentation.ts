import ep001Cover from "@/assets/ep001.png.asset.json";
import { Draw } from "@/lib/deck-draw";
import type { DeckSlide, Ink, Primitive } from "@/lib/deck-model";
import { EP010_WEEK_1, EP010_WEEK_2, EP010_CHALLENGE_START } from "./ep010-challenge";
import {
  arrow,
  box,
  cards,
  challengeRows,
  INKS,
  link,
  loop,
  reveal,
  STAGES,
  stageStrip,
  text,
} from "./ep010-draw";

const EP001 = "https://www.youtube.com/live/bJTXs9y39Lw";

/** Opening frame: the title on the left, EP001 on the right. */
function cover(s: DeckSlide): Primitive[] {
  const d = new Draw();
  const [first] = s.entries;
  box(d, 1140, 190, 724, 760);
  d.image(ep001Cover.url, 1172 / 144, 222 / 144, 660 / 144, 371 / 144);
  text(d, "WHERE WE STARTED", 1172, 622, 660, 40, { size: 26, mono: true, color: "teal" });
  text(d, first!.title, 1172, 672, 660, 100, { size: 40, bold: true });
  text(d, first!.body, 1172, 782, 660, 84, { size: 30, color: "muted", top: true });
  text(d, "Watch EP001 >", 1172, 884, 660, 44, { size: 28, mono: true, color: "teal" });
  link(d, EP001, "Watch EP001", 1140, 190, 724, 760);
  text(d, "Saturday 2 January 2027 · 7:00 PM Cairo · 60 minutes", 56, 800, 1020, 44, {
    size: 30,
    bold: true,
  });
  text(d, "10th Episode Special · Hany Saad & Ahmed Mamdoh", 56, 850, 1020, 40, { size: 28 });
  text(d, "Watch EP010 >", 56, 900, 400, 44, { size: 28, mono: true, color: "teal" });
  link(d, "https://youtube.com/live/S9jv0GSSDUo", "Watch EP010", 56, 896, 400, 52);
  const left = s.nodes.filter((node) => node.y < 180 || node.y > 960 || node.x < 1100);
  return [...left, ...d.nodes];
}

function nineEpisodes(d: Draw, s: DeckSlide) {
  s.entries.forEach(({ title, body, url }, i) =>
    reveal(d, Math.floor(i / 3), () => {
      const [episode, name] = title.split(" • ");
      const x = 56 + Math.floor(i / 3) * 611;
      const y = 285 + (i % 3) * 205;
      const ink = (["primary", "teal", "violet"] as const)[Math.floor(i / 3)]!;
      box(d, x, y, 586, 190);
      box(d, x, y, 8, 190, ink);
      text(d, `${episode} >`, x + 32, y + 14, 530, 36, { size: 26, mono: true, color: ink });
      text(d, name!, x + 32, y + 52, 536, 46, { size: 32, bold: true });
      text(d, body, x + 32, y + 106, 536, 74, { size: 26, color: "muted", top: true });
      link(d, url, title, x, y, 586, 190);
    }),
  );
}

function oneRequest(d: Draw, s: DeckSlide) {
  const [request, question, rule] = s.entries;
  stageStrip(d, -1);
  box(d, 56, 364, 1808, 250, "panel2", "teal");
  text(d, request!.title, 96, 380, 1728, 150, { size: 72, bold: true, align: "center" });
  text(d, request!.body, 96, 530, 1728, 50, { size: 30, color: "muted", align: "center" });
  reveal(d, 1, () =>
    text(d, question!.title, 56, 644, 1808, 90, {
      size: 50,
      bold: true,
      color: "teal",
      align: "center",
    }),
  );
  reveal(d, 2, () => {
    box(d, 360, 764, 1200, 150, "panel", "amber");
    text(d, rule!.title, 390, 776, 1140, 70, {
      size: 46,
      bold: true,
      color: "amber",
      align: "center",
    });
    text(d, rule!.body, 390, 846, 1140, 50, { size: 30, align: "center" });
  });
}

function updates(d: Draw, s: DeckSlide) {
  const contract = s.entries[6]!;
  const credit = s.entries[7]!;
  d.image(credit.url!, 56 / 144, 280 / 144, 440 / 144, 550 / 144);
  text(d, credit.title, 56, 838, 440, 32, { size: 24, bold: true });
  text(d, "Supplied illustration · Open full size >", 56, 870, 440, 30, {
    size: 22,
    color: "teal",
  });
  link(d, credit.url, "2026 model timeline by @AdamHoltererer", 56, 280, 440, 620);
  s.entries.slice(0, 6).forEach(({ title, body, url }, i) => {
    const [month, name] = title.split(" • ");
    const rattle = name === "Anthropic Rattle";
    const x = 528 + (i % 2) * 676;
    const y = 280 + Math.floor(i / 2) * 208;
    box(d, x, y, 660, 196, "panel", rattle ? "violet" : undefined);
    box(d, x, y, 8, 196, INKS[i]!);
    text(d, month!, x + 32, y + 16, 90, 48, { size: 26, mono: true, color: INKS[i]! });
    text(d, `${name} >`, x + 124, y + 16, 516, 48, { size: 32, bold: true });
    text(d, body, x + 32, y + 70, 608, rattle ? 44 : 84, { size: 28, top: !rattle });
    if (rattle)
      reveal(d, 1, () =>
        text(d, `${contract.title}: ${contract.body}`, x + 32, y + 116, 608, 70, {
          size: 26,
          bold: true,
          color: "violet",
          top: true,
        }),
      );
    link(d, url, name!, x, y, 660, 196);
  });
}

function source(d: Draw, s: DeckSlide, y = 808) {
  const entry = s.entries[s.entries.length - 1]!;
  text(d, `${entry.title} >  ${entry.body}`, 56, y, 1808, 56, { size: 28, color: "muted" });
  link(d, entry.url, entry.title, 56, y, 1808, 56);
}

/** Boxes joined by arrows, left to right. */
function chain(
  d: Draw,
  entries: DeckSlide["entries"],
  x: number,
  y: number,
  w: number,
  h: number,
  ink: (i: number) => Ink,
) {
  const gap = 54;
  const width = (w - gap * (entries.length - 1)) / entries.length;
  entries.forEach(({ title, body }, i) => {
    const left = x + i * (width + gap);
    box(d, left, y, width, h, "panel2", ink(i));
    text(d, title, left + 20, y + 20, width - 40, 90, { size: 32, bold: true, color: ink(i) });
    text(d, body, left + 20, y + 122, width - 40, h - 140, { size: 29, top: true });
    if (i)
      arrow(
        d,
        [
          [left - gap + 8, y + h / 2],
          [left - 8, y + h / 2],
        ],
        "teal",
      );
  });
}

/** Label and sentence rows, such as Given / When / Then. */
function rows(
  d: Draw,
  entries: DeckSlide["entries"],
  x: number,
  y: number,
  w: number,
  h: number,
  labelWidth = 170,
) {
  const gap = 14;
  const height = (h - gap * (entries.length - 1)) / entries.length;
  entries.forEach(({ title, body }, i) => {
    const top = y + i * (height + gap);
    box(d, x, top, w, height, "panel2");
    text(d, title, x + 28, top, labelWidth - 28, height, { size: 34, bold: true, color: "teal" });
    text(d, body, x + labelWidth + 10, top, w - labelWidth - 34, height, { size: 33 });
  });
}

type Picture = (d: Draw, entries: DeckSlide["entries"]) => void;

/** One picture per stage, inside x 660–1844 and y 372–860. */
const STAGE_PICTURES: Record<string, Picture> = {
  "stage-plan": (d, entries) =>
    entries.forEach(({ title, body }, i) => {
      const ink: Ink = i ? "amber" : "teal";
      const x = 660 + i * 602;
      const [meaning, places] = body.split("\n");
      box(d, x, 372, 582, 488, "panel2", ink);
      text(d, title, x + 36, 400, 510, 90, { size: 56, bold: true, color: ink });
      text(d, meaning!, x + 36, 510, 510, 110, { size: 36, top: true });
      text(d, "8", x + 36, 630, 70, 110, { size: 80, bold: true, color: ink });
      arrow(
        d,
        [
          [x + 116, 685],
          [x + 216, 685],
        ],
        ink,
      );
      text(d, i ? "7" : "8", x + 240, 630, 70, 110, { size: 80, bold: true, color: ink });
      text(d, places!, x + 36, 760, 510, 70, { size: 30, color: "muted", top: true });
    }),
  "stage-design": (d, entries) => {
    const at = [
      [660, 500, 300],
      [1060, 392, 400],
      [1060, 560, 400],
      [1560, 500, 284],
    ] as const;
    for (const [from, to] of [
      [960, 1060],
      [1560, 1460],
    ] as const)
      for (const y of [450, 618])
        arrow(d, [
          [from, 556],
          [(from + to) / 2, 556],
          [(from + to) / 2, y],
          [to, y],
        ]);
    at.forEach(([x, y, w], i) => {
      const { title, body } = entries[i]!;
      const ink = (["primary", "teal", "amber", "primary"] as const)[i]!;
      box(d, x, y, w, 120, "panel2", ink);
      text(d, title, x + 20, y + 12, w - 40, 50, { size: 32, bold: true, color: ink });
      text(d, body, x + 20, y + 62, w - 40, 46, { size: 25 });
    });
    entries.slice(4).forEach(({ title, body }, i) => {
      const x = 660 + i * 602;
      box(d, x, 736, 582, 124, i ? "panel2" : "panel", i ? "green" : "border");
      text(d, title + (i ? " · our choice" : ""), x + 24, 748, 534, 50, {
        size: 31,
        bold: true,
        color: i ? "green" : "muted",
      });
      text(d, body, x + 24, 798, 534, 46, { size: 29 });
    });
  },
  "stage-build": (d, entries) => {
    chain(d, entries, 660, 420, 1184, 340, (i) => INKS[i]!);
    text(d, "Saved once, even if the button is pressed twice", 660, 790, 1184, 60, {
      size: 31,
      color: "muted",
      align: "center",
    });
  },
  "stage-test": (d, entries) => rows(d, entries, 660, 372, 1184, 488),
  "stage-deploy": (d, entries) => rows(d, entries, 660, 372, 1184, 488, 110),
  "stage-maintain": (d, entries) => rows(d, entries, 660, 372, 1184, 488, 290),
};

function stageSlide(d: Draw, s: DeckSlide) {
  const current = STAGES.findIndex((name) => s.id === `stage-${name.toLowerCase()}`);
  const ink = INKS[current]!;
  const [ask, output, ...picture] = s.entries;
  stageStrip(d, current);
  box(d, 56, 352, 560, 330);
  box(d, 56, 352, 8, 330, ink);
  text(d, ask!.title, 96, 374, 490, 56, { size: 34, bold: true, color: ink });
  text(d, ask!.body, 96, 440, 490, 226, { size: 37, top: true });
  box(d, 640, 352, 1224, 528);
  reveal(d, 1, () => {
    STAGE_PICTURES[s.id]!(d, picture);
    box(d, 56, 706, 560, 174, "panel2", ink);
    text(d, output!.title, 96, 722, 490, 50, { size: 28, mono: true, color: ink });
    text(d, output!.body, 96, 774, 490, 90, { size: 36, bold: true });
  });
}

function factoryIdea(d: Draw, s: DeckSlide) {
  const idea = s.entries[5]!;
  text(d, idea.body, 56, 276, 1808, 110, { size: 36 });
  reveal(d, 1, () => {
    chain(d, s.entries.slice(0, 5), 56, 420, 1808, 250, (i) => INKS[i]!);
    arrow(
      d,
      [
        [1700, 676],
        [1700, 744],
        [960, 744],
        [960, 682],
      ],
      "rose",
    );
    text(d, "A precise failure goes into the next attempt", 1010, 752, 640, 46, {
      size: 27,
      color: "rose",
      align: "center",
    });
  });
  source(d, s, 824);
}

function specification(d: Draw, s: DeckSlide) {
  s.entries.forEach(({ title, body }, i) =>
    reveal(d, i, () => {
      const [list, booking] = body.split("\n");
      const x = 56 + i * 916;
      const ink: Ink = i ? "rose" : "teal";
      box(d, x, 285, 892, 595, "panel", ink);
      text(d, `${title} a workshop`, x + 44, 310, 800, 90, { size: 52, bold: true, color: ink });
      text(d, "SHORTLIST", x + 44, 430, 800, 40, { size: 26, mono: true, color: "muted" });
      text(d, list!, x + 44, 474, 800, 110, { size: 40, top: true });
      box(d, x + 32, 620, 828, 220, "panel2");
      text(d, "BOOKINGS", x + 60, 644, 760, 40, { size: 26, mono: true, color: "amber" });
      text(d, booking!, x + 60, 690, 760, 110, { size: 40, bold: true, top: true });
    }),
  );
}

function environment(d: Draw, s: DeckSlide) {
  box(d, 680, 400, 560, 300, "panel2", "violet");
  text(d, "Agent", 680, 440, 560, 110, {
    size: 64,
    bold: true,
    color: "violet",
    align: "center",
  });
  text(d, "Gets the same start every time", 710, 560, 500, 80, { size: 31, align: "center" });
  reveal(d, 1, () =>
    s.entries.slice(0, 6).forEach(({ title, body }, i) => {
      const right = i > 2;
      const x = right ? 1344 : 56;
      const y = 285 + (i % 3) * 176;
      box(d, x, y, 520, 160);
      box(d, x, y, 8, 160, INKS[i]!);
      text(d, title, x + 36, y + 20, 460, 54, { size: 34, bold: true, color: INKS[i]! });
      text(d, body, x + 36, y + 78, 460, 66, { size: 29, top: true });
      const edge: [number, number] = [right ? 1338 : 582, y + 80];
      const agent: [number, number] = [right ? 1246 : 674, 470 + (i % 3) * 80];
      arrow(d, i === 5 ? [agent, edge, agent] : [edge, agent], "teal");
    }),
  );
  source(d, s, 830);
}

function execution(d: Draw, s: DeckSlide) {
  box(d, 56, 285, 1808, 360, "panel", "teal");
  text(d, "ONE TASK: REMOVE A SAVED WORKSHOP", 92, 300, 1700, 50, {
    size: 28,
    mono: true,
    color: "teal",
  });
  chain(d, s.entries.slice(0, 3), 92, 368, 1736, 246, (i) => INKS[i]!);
  reveal(d, 1, () => {
    const out = s.entries[3]!;
    d.box(56 / 144, 690 / 144, 1808 / 144, 190 / 144, {
      fill: null,
      line: "rose",
      dash: true,
      r: 0.06,
    });
    text(d, out.title, 96, 708, 1700, 60, { size: 36, bold: true, color: "rose" });
    text(d, out.body, 96, 776, 1728, 80, { size: 36 });
  });
}

function evaluation(d: Draw, s: DeckSlide) {
  chain(d, s.entries.slice(0, 3), 56, 285, 940, 250, () => "primary");
  arrow(
    d,
    [
      [1006, 410],
      [1066, 410],
    ],
    "teal",
  );
  s.entries.slice(3, 5).forEach(({ title, body }, i) => {
    const y = 285 + i * 130;
    box(d, 1076, y, 788, 120, "panel2", i ? "amber" : "teal");
    text(d, title, 1106, y, 150, 120, { size: 32, bold: true, color: i ? "amber" : "teal" });
    text(d, body, 1266, y, 580, 120, { size: 36 });
  });
  reveal(d, 1, () => {
    const fail = s.entries[5]!;
    box(d, 56, 570, 1808, 230, "panel", "rose");
    text(d, fail.title, 92, 582, 700, 56, { size: 34, bold: true, color: "rose" });
    fail.body
      .split(/(?<=\.)\s+/)
      .forEach((line, i) => text(d, line, 92 + i * 586, 648, 552, 130, { size: 36, top: true }));
  });
  source(d, s, 824);
}

/** Live mode works as a two-way switch: first what stays, then what is new. */
function reuse(d: Draw, s: DeckSlide) {
  for (const [column, name, ink] of [
    [0, "Keep", "teal"],
    [1, "New", "amber"],
  ] as const) {
    const x = 56 + column * 916;
    const items = s.entries.filter((entry) => entry.title === name);
    const label = column ? "What is different this time?" : "What is already in place?";
    text(d, label, x, 276, 892, 60, { size: 36, bold: true });
    const top = (i: number) => 350 + i * 133;
    items.forEach(({ body }, i) => {
      box(d, x, top(i), 892, 118);
      text(d, body, x + 40, top(i), 660, 118, { size: 34 });
    });
    reveal(d, column + 1, () =>
      items.forEach((_, i) => {
        box(d, x, top(i), 12, 118, ink);
        d.box(x / 144, top(i) / 144, 892 / 144, 118 / 144, {
          fill: null,
          line: ink,
          lw: 2,
          r: 0.06,
        });
        box(d, x + 724, top(i) + 32, 140, 54, ink);
        text(d, name.toUpperCase(), x + 724, top(i) + 32, 140, 54, {
          size: 27,
          bold: true,
          color: "background",
          align: "center",
        });
      }),
    );
  }
}

function customer(d: Draw, s: DeckSlide) {
  const [problem, ...roles] = s.entries;
  box(d, 56, 285, 1808, 150, "panel2", "amber");
  text(d, problem!.title, 96, 298, 1728, 50, { size: 29, color: "muted" });
  text(d, problem!.body, 96, 346, 1728, 76, { size: 44, bold: true, color: "amber" });
  reveal(d, 1, () =>
    roles.forEach(({ title, body, url }, i) => {
      const x = 56 + i * 611;
      box(d, x, 465, 586, 415);
      box(d, x, 465, 586, 8, INKS[i]!);
      text(d, title + (url ? " >" : ""), x + 36, 496, 520, 110, {
        size: 38,
        bold: true,
        color: INKS[i]!,
      });
      text(d, body, x + 36, 626, 520, 230, { size: 36, top: true });
      link(d, url, title, x, 465, 586, 415);
    }),
  );
}

function pilot(d: Draw, s: DeckSlide) {
  chain(d, s.entries.slice(0, 4), 56, 285, 1808, 380, (i) => INKS[i]!);
  reveal(d, 1, () => {
    const brief = s.entries[4]!;
    box(d, 56, 705, 1808, 175, "panel2", "teal");
    text(d, brief.title, 96, 720, 1700, 60, { size: 38, bold: true, color: "teal" });
    text(d, brief.body, 96, 786, 1728, 76, { size: 36 });
  });
}

function worxforge(d: Draw, s: DeckSlide) {
  const quote = s.entries[0]!;
  text(d, quote.title, 56, 285, 890, 180, { size: 50, bold: true, top: true });
  text(d, quote.body, 56, 440, 890, 130, { size: 31, color: "muted", top: true });
  EP010_CHALLENGE_START.forEach(({ label, url }, i) => {
    const y = 590 + i * 74;
    box(d, 56, y, 890, 62);
    text(d, `${label} >`, 84, y, 840, 62, { size: 29, bold: true, color: "teal" });
    link(d, url, label, 56, y, 890, 62);
  });
  s.entries.slice(5).forEach(({ title, body, url }, i) => {
    const x = 1010 + i * 430;
    d.image(url!, x / 144, 285 / 144, 400 / 144, 566 / 144);
    text(d, `${title} >`, x, 856, 400, 32, { size: 26, bold: true, color: "teal" });
    text(d, body, x, 886, 400, 28, { size: 23 });
    link(d, url, `${title}: ${body}`, x, 285, 400, 630);
  });
}

function copilotPrompt(d: Draw, s: DeckSlide) {
  const [prompt, ...checks] = s.entries;
  box(d, 56, 285, 760, 595, "panel2", "violet");
  text(d, prompt!.title, 92, 300, 690, 60, { size: 32, bold: true, color: "violet" });
  text(d, prompt!.body, 92, 376, 690, 480, { size: 37, top: true });
  reveal(d, 1, () =>
    checks.forEach(({ title, body }, i) => {
      const y = 285 + i * 100.6;
      box(d, 840, y, 1024, 90);
      text(d, title, 868, y, 50, 90, { size: 36, bold: true, color: "teal" });
      text(d, body, 926, y, 920, 90, { size: 27 });
    }),
  );
}

function shareProject(d: Draw, s: DeckSlide) {
  text(d, "Your comment, in four lines", 56, 276, 1808, 50, { size: 30, color: "muted" });
  rows(d, s.entries.slice(0, 4), 56, 336, 1808, 340, 1010);
  reveal(d, 1, () =>
    s.entries.slice(4).forEach(({ title, body, url }, i) => {
      const x = 56 + i * 916;
      const ink: Ink = i ? "amber" : "teal";
      box(d, x, 706, 892, 180, "panel", ink);
      text(d, `${title} >`, x + 40, 722, 820, 74, { size: 42, bold: true, color: ink });
      text(d, body, x + 40, 800, 820, 72, { size: 31, top: true });
      link(d, url, title, x, 706, 892, 180);
    }),
  );
}

const LAYOUTS: Record<string, (d: Draw, s: DeckSlide) => void> = {
  "nine-episodes": nineEpisodes,
  "one-request": oneRequest,
  "updates-2026": updates,
  "playbook-loop": (d, s) => {
    loop(d, s);
    source(d, s);
  },
  "factory-idea": factoryIdea,
  "factory-specification": specification,
  "factory-environment": environment,
  "factory-execution": execution,
  "factory-evaluation": evaluation,
  "factory-reuse": reuse,
  "fde-customer": customer,
  "fde-pilot": pilot,
  "fde-path": cards,
  "worxforge-case": worxforge,
  "learning-week": (d) => challengeRows(d, EP010_WEEK_1),
  "workshop-finder": (d) => challengeRows(d, EP010_WEEK_2, 346, 540),
  "copilot-prompt": copilotPrompt,
  "share-project": shareProject,
};

export function ep010PresentationNodes(s: DeckSlide): Primitive[] {
  if (s.id === "cover") return cover(s);
  if (s.id === "comb-shaped") {
    // The supplied picture, whole and unedited. It carries its own title.
    const src = s.entries[0]!.url!;
    const d = new Draw();
    const width = (1080 * 1600) / 1054;
    link(d, src, "The Agentic Software Engineer, full size", (1920 - width) / 2, 0, width, 1080);
    return [
      { kind: "rect", x: 0, y: 0, width: 1920, height: 1080, ink: "background" },
      { kind: "image", x: (1920 - width) / 2, y: 0, width, height: 1080, src },
      ...d.nodes,
    ];
  }
  if (s.layout !== "canvas") return s.nodes;
  const d = new Draw();
  if (s.id.startsWith("stage-")) stageSlide(d, s);
  else LAYOUTS[s.id]?.(d, s);
  if (s.takeaway) text(d, s.takeaway, 56, 908, 1808, 70, { size: 32, bold: true, color: "teal" });
  return [...s.nodes, ...d.nodes];
}
