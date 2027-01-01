import ep001Cover from "@/assets/ep001.png.asset.json";
import qr from "@/assets/ep010-challenge-qr.json";
import { measureText, type DeckSlide, type Ink, type Primitive } from "@/lib/deck-model";
import { EP010_SUBTITLE, EP010_TITLE, EP010_TOPIC } from "./ep010-agenda";
import {
  EP010_CHALLENGE_START,
  EP010_WEEK_1,
  EP010_WEEK_2,
  splitLinks,
  type ChallengeLink,
} from "./ep010-challenge";
import { frame, Scene, STAGES, takeaway } from "./ep010-draw";
import { FACTORY_SCENES, machines } from "./ep010-factory";
import { PLAYBOOK_SCENES } from "./ep010-playbook";

type Draw = (c: Scene, s: DeckSlide) => void;

/** Opening frame: the title, where we started, and the factory the hour walks through. */
const cover: Draw = (c, s) => {
  const [first] = s.entries;
  c.glow(1380, 560, 400, "primary");
  c.glow(420, 420, 380, "violet", 0.01);
  c.text("The 2027", 56, 122, 1000, 130, { size: 128, bold: true, color: "amber" });
  c.text(EP010_TITLE.replace("The 2027 ", ""), 56, 252, 1100, 130, { size: 112, bold: true });
  c.text(EP010_TOPIC, 56, 394, 1000, 70, { size: 52, bold: true, color: "teal" });
  c.text(EP010_SUBTITLE, 56, 462, 1000, 52, { size: 36, color: "muted" });
  c.text("Saturday 2 January 2027 · 7:00 PM Cairo · 60 minutes", 56, 528, 1000, 44, {
    size: 29,
    bold: true,
  });
  c.text("10th Episode Special · Hany Saad & Ahmed Mamdoh", 56, 572, 1000, 40, {
    size: 28,
    color: "muted",
  });
  machines(c, 150, 838, 0.92, () => 0, 0.012);
  c.box(1344, 122, 520, 496, { fill: "panel", line: "teal", r: 26 });
  c.image(ep001Cover.url, 1364, 142, 480, 301);
  c.text("Where we started", 1364, 452, 300, 36, { size: 26, mono: true, color: "teal" });
  c.text("EP001 >", 1664, 452, 180, 36, { size: 26, bold: true, color: "teal", align: "right" });
  c.text(first!.title, 1364, 492, 480, 110, { size: 40, bold: true });
  c.link("https://www.youtube.com/live/bJTXs9y39Lw", "Watch EP001", 1344, 122, 520, 496);
  c.link("https://youtube.com/live/S9jv0GSSDUo", "Watch EP010", 56, 122, 1100, 490);
};

/** The two weeks as a calendar, with the finished app and the reference links below. */
const challengeStart: Draw = (c, s) => {
  const quote = s.entries[0]!;
  const weeks: [string, string, Ink, [string, string, number][]][] = [
    [
      "Week 1",
      "Study",
      "primary",
      [
        ["C#", "braces", 1],
        ["EF Core", "database", 1],
        ["API", "webhook", 1],
        ["React", "app-window", 1],
        ["Copilot", "bot", 1],
        ["Connect the pieces", "route", 2],
      ],
    ],
    [
      "Week 2",
      "Build",
      "teal",
      [
        ["Requirements", "clipboard-list", 1],
        ["Build with a coding agent", "hammer", 4],
        ["Test and share", "rocket", 2],
      ],
    ],
  ];
  weeks.forEach(([label, goal, ink, parts], row) => {
    const y = 226 + row * 184;
    c.box(56, y, 270, 168, { fill: ink });
    c.text(label, 84, y + 22, 220, 58, { size: 44, bold: true, color: "background" });
    c.text(goal, 84, y + 84, 220, 56, { size: 36, color: "background" });
    let day = 0;
    for (const [name, icon, days] of parts) {
      const x = 342 + day * 219.4;
      const w = days * 219.4 - 14;
      const first = row * 7 + day + 1;
      c.arrive(
        { dx: -40, dy: 0 },
        () => {
          c.box(x, y, w, 168, { fill: ink, alpha: 0.15 });
          c.text(
            days > 1 ? `Days ${first}–${first + days - 1}` : `Day ${first}`,
            x + 18,
            y + 14,
            w - 90,
            40,
            {
              size: 26,
              mono: true,
              color: ink,
            },
          );
          c.icon(icon, x + w - 62, y + 16, 42, ink);
          c.text(name, x + 18, y + 72, w - 30, 80, { size: days > 1 ? 36 : 27, bold: true });
        },
        (first - 1) * 0.07,
      );
      day += days;
    }
  });
  c.glow(300, 750, 200, "teal");
  c.workshop(84, 606, 0.72, "saved");
  c.text(quote.title, 470, 604, 1394, 62, { size: 46, bold: true });
  c.text(quote.body, 470, 668, 1394, 48, { size: 29, color: "muted" });
  EP010_CHALLENGE_START.forEach(({ label, url }, i) => {
    const x = 470 + (i % 2) * 704;
    const y = 738 + Math.floor(i / 2) * 88;
    c.box(x, y, 690, 74, { fill: "panel2", r: 18 });
    c.icon(["github", "file-text", "network", "code"][i]!, x + 22, y + 18, 38, "teal");
    c.text(`${label} >`, x + 76, y, 606, 74, { size: 27, bold: true });
    c.link(url, label, x, y, 690, 74);
  });
};

/** WorxForge videos as topic and creator rows, then the other links as chips. */
const study = (c: Scene, links: ChallengeLink[], x: number, y: number, w: number) => {
  const { videos, others } = splitLinks(links);
  // One video gets a large card. Several share the same height.
  const k = videos.length === 1 && w < 400 ? 1.4 : 1;
  const pad = k > 1 ? 14 : 4;
  for (const { ref, name, creator, url } of videos) {
    c.box(x, y, w, 58 * k, { fill: "teal", alpha: 0.16, r: 14 });
    c.text(name, x + pad, y + 2 * k, w - pad, 30 * k, { size: 22 * k, bold: true, nowrap: true });
    c.icon("youtube", x + pad, y + 31 * k, 24 * k, "teal");
    c.text(`${ref} · ${creator}`, x + pad + 4 + 28 * k, y + 29 * k, w - pad - 8 - 28 * k, 27 * k, {
      size: k > 1 ? 26 : 22,
      color: "teal",
      nowrap: true,
    });
    c.link(url, `${name}, ${creator}`, x, y, w, 58 * k);
    y += 58 * k + 6 * k;
  }
  c.chips(others, x, y, w, k > 1 ? 24 : 22);
};

/** Five study days as columns, then a weekend that joins them. */
const week1: Draw = (c) => {
  const icons = ["braces", "database", "webhook", "app-window", "bot"];
  EP010_WEEK_1.forEach(({ label, topic, concepts, task, links }, i) => {
    const ink = STAGES[i]![2];
    if (!links.length) {
      c.at(i, () => {
        c.box(56, 816, 1808, 90, { fill: ink });
        c.icon("route", 84, 836, 50, "background");
        c.text(label, 160, 816, 180, 90, { size: 28, mono: true, color: "background" });
        c.text(topic, 322, 816, 400, 90, { size: 36, bold: true, color: "background" });
        c.text(task, 742, 816, 1100, 90, { size: 27, color: "background" });
      });
      return;
    }
    c.at(i, () => {
      // Day 4 carries four videos, so its column is wider.
      const w = i === 3 ? 376 : 341;
      const x = 56 + i * 358 + (i === 4 ? 35 : 0);
      c.box(x, 226, w, 578, { fill: ink, alpha: 0.13 });
      c.badge(icons[i]!, x + 50, 272, 34, ink, true);
      c.text(label, x + 98, 246, 230, 52, { size: 30, mono: true, color: ink });
      c.text(topic, x + 18, 312, w - 30, 78, { size: 30, bold: true });
      c.text(concepts!, x + 18, 392, w - 30, 92, { size: 24, color: "muted", top: true });
      study(c, links, x + 4, 490, w - 8);
    });
  });
};

const week2: Draw = (c) => {
  c.glow(300, 560, 250, "teal");
  c.phone(76, 226, 400, 670);
  c.text("Workshop Finder", 100, 262, 352, 50, { size: 32, bold: true, align: "center" });
  (
    [
      ["Browse", "search", "primary"],
      ["Save", "bookmark", "teal"],
      ["Book", "ticket", "amber"],
      ["Cancel", "undo-2", "rose"],
    ] as [string, string, Ink][]
  ).forEach(([label, icon, ink], i) => {
    c.box(104, 330 + i * 136, 344, 118, { fill: ink, alpha: 0.18 });
    c.badge(icon, 168, 389 + i * 136, 38, ink, true);
    c.text(label, 232, 330 + i * 136, 200, 118, { size: 38, bold: true });
  });
  const icons = ["clipboard-list", "hammer", "rocket"];
  EP010_WEEK_2.forEach(({ label, topic, task, links }, i) =>
    c.at(i, () => {
      const y = 226 + i * 226;
      const ink = STAGES[i]![2];
      c.box(600, y, 1264, 212, { fill: ink, alpha: 0.13 });
      if (i)
        c.line(
          [
            [566, y - 74],
            [566, y + 54],
          ],
          "border",
          5,
          false,
        );
      c.disc(566, y + 100, 52, { fill: "background" });
      c.badge(icons[i]!, 566, y + 100, 46, ink, true);
      c.text(label, 640, y + 10, 400, 38, { size: 27, mono: true, color: ink });
      c.text(topic, 640, y + 46, 670, 44, { size: 31, bold: true });
      c.text(task, 640, y + 92, 670, 116, { size: 24, color: "muted", top: true });
      study(c, links, 1330, y + 16, 520);
    }),
  );
};

const starterPrompt: Draw = (c, s) => {
  const [prompt, ...checks] = s.entries;
  c.glow(420, 560, 320, "violet");
  c.box(56, 232, 800, 660, { fill: "panel", line: "violet", r: 28 });
  c.box(56, 232, 800, 92, { fill: "violet", r: 28 });
  c.icon("bot", 88, 252, 52, "background");
  c.text(prompt!.title, 158, 232, 670, 92, { size: 32, bold: true, color: "background" });
  c.text(prompt!.body, 96, 344, 720, 520, { size: 43, bold: true });
  checks.forEach(({ body }, i) =>
    c.at(i < 3 ? 1 : 2, () => {
      const y = 232 + i * 111;
      c.box(892, y, 972, 99, { fill: "green", alpha: 0.13 });
      c.badge("check", 946, y + 49, 30, "green", true);
      c.text(body, 1000, y, 846, 99, { size: 29 });
    }),
  );
};

/** A comment ready to post, and the code that opens the challenge. */
const share: Draw = (c, s) => {
  const [challenge, comment] = s.entries.slice(4);
  c.badge("user", 112, 290, 52, "primary", true);
  c.box(188, 232, 1016, 490, { fill: "panel", line: "border", r: 28 });
  c.text("Your comment on EP010", 226, 246, 900, 50, { size: 29, color: "muted" });
  s.entries.slice(0, 4).forEach(({ title, body }, i) => {
    const y = 306 + i * 100;
    c.icon(["github", "sparkles", "wrench", "lightbulb"][i]!, 226, y + 24, 44, "teal");
    c.text(title, 296, y, 880, 50, { size: 34, bold: true });
    c.text(body, 296, y + 46, 880, 40, { size: 28, color: "muted" });
  });
  c.at(1, () => {
    c.box(188, 748, 1016, 140, { fill: "amber", r: 28 });
    c.icon("youtube", 226, 784, 68, "background");
    c.text(`${comment!.title} >`, 322, 756, 860, 70, { size: 42, bold: true, color: "background" });
    c.text(comment!.body, 322, 822, 860, 50, { size: 28, color: "background" });
    c.link(comment!.url, comment!.title, 188, 748, 1016, 140);
  });
  c.at(1, () => {
    c.box(1250, 232, 614, 656, { fill: "teal", alpha: 0.16, line: "teal", r: 28 });
    const cell = 10;
    const size = qr.rows.length * cell;
    const [x, y] = [1557 - size / 2, 262];
    c.nodes.push({ kind: "rect", x, y, width: size, height: size, ink: "qr-background" });
    qr.rows.forEach((row, r) => {
      for (const run of row.matchAll(/1+/g))
        c.nodes.push({
          kind: "rect",
          x: x + run.index * cell,
          y: y + r * cell,
          width: run[0].length * cell,
          height: cell,
          ink: "qr-foreground",
        });
    });
    c.text(`${challenge!.title} >`, 1276, 692, 562, 66, { size: 42, bold: true, align: "center" });
    c.text(challenge!.body, 1290, 760, 534, 100, { size: 28, align: "center", color: "muted" });
    c.link(challenge!.url, challenge!.title, 1250, 232, 614, 656);
  });
};

const SCENES: Record<string, Draw> = {
  ...PLAYBOOK_SCENES,
  ...FACTORY_SCENES,
  "worxforge-case": challengeStart,
  "learning-week": week1,
  "workshop-finder": week2,
  "copilot-prompt": starterPrompt,
  "share-project": share,
};

export function ep010PresentationNodes(s: DeckSlide, index: number, total: number): Primitive[] {
  if (s.id === "comb-shaped") {
    // The supplied picture, whole and unedited. It carries its own title.
    const src = s.entries[0]!.url!;
    const c = new Scene();
    const width = (1080 * 1600) / 1054;
    c.nodes.push({ kind: "rect", x: 0, y: 0, width: 1920, height: 1080, ink: "background" });
    c.image(src, (1920 - width) / 2, 0, width, 1080);
    c.link(src, "The Agentic Software Engineer, full size", (1920 - width) / 2, 0, width, 1080);
    return c.nodes;
  }
  const c = frame(s, index, total);
  if (s.id === "cover") {
    cover(c, s);
    return c.nodes;
  }
  const size = Math.min(72, Math.floor((72 * 1808) / measureText(s.title, 72, "title")));
  c.text(s.title, 56, 108, 1808, 100, { size, bold: true });
  const scene = SCENES[s.id];
  // Reference slides keep the shared two-column directory.
  if (!scene) return [...c.nodes, ...s.nodes.filter((node) => node.y > 250 && node.y < 1000)];
  scene(c, s);
  if (s.id.startsWith("stage-")) {
    const ink = STAGES.find(([name]) => s.id === `stage-${name.toLowerCase()}`)![2];
    let left = 1864;
    c.at(c.last, () => (left = c.output(s.entries[1]!.body, ink)));
    takeaway(c, s.takeaway!, left - 80);
  } else if (s.takeaway) takeaway(c, s.takeaway);
  return c.nodes;
}
