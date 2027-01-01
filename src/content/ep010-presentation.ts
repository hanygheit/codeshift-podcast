import ep001Cover from "@/assets/ep001.png.asset.json";
import qr from "@/assets/ep010-challenge-qr.json";
import { measureText, type DeckSlide, type Ink, type Primitive } from "@/lib/deck-model";
import { EP010_SUBTITLE, EP010_TITLE, EP010_TOPIC } from "./ep010-agenda";
import { EP010_CHALLENGE_START, EP010_WEEK_1, EP010_WEEK_2 } from "./ep010-challenge";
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

const worxforge: Draw = (c, s) => {
  const quote = s.entries[0]!;
  c.glow(1440, 560, 340, "teal");
  (["4", "4", "1"] as const).forEach((n, i) => {
    const ink = (["primary", "teal", "amber"] as Ink[])[i]!;
    const x = 56 + i * 316;
    c.box(x, 232, 296, 236, { fill: ink, alpha: 0.14 });
    c.text(n, x, 236, 296, 150, { size: 140, bold: true, color: ink, align: "center" });
    c.text(["students", "weeks", "working application"][i]!, x + 10, 386, 276, 70, {
      size: 31,
      bold: true,
      align: "center",
    });
  });
  c.text(quote.title, 56, 486, 928, 50, { size: 31, bold: true });
  c.text(quote.body, 56, 536, 928, 80, { size: 27, color: "muted", top: true });
  EP010_CHALLENGE_START.forEach(({ label, url }, i) => {
    const y = 634 + i * 66;
    c.box(56, y, 928, 56, { fill: "panel2", r: 16 });
    c.icon(["github", "file-text", "network", "code"][i]!, 76, y + 11, 34, "teal");
    c.text(`${label} >`, 128, y, 840, 56, { size: 29, bold: true });
    c.link(url, label, 56, y, 928, 56);
  });
  s.entries.slice(5).forEach(({ title, body, url }, i) => {
    const x = 1036 + i * 424;
    c.box(x - 8, 224, 420, 590, { fill: "teal", alpha: 0.4, r: 14 });
    c.image(url!, x, 232, 404, 404 * (1521 / 1075));
    c.text(`${title} >`, x, 820, 404, 40, { size: 28, bold: true, color: "teal" });
    c.text(body, x, 858, 404, 34, { size: 26 });
    c.link(url, `${title}: ${body}`, x, 232, 404, 660);
  });
};

/** Five study days as columns, then a weekend that joins them. */
const week1: Draw = (c) => {
  const icons = ["braces", "database", "webhook", "app-window", "bot"];
  EP010_WEEK_1.forEach(({ label, topic, task, links }, i) => {
    const ink = STAGES[i]![2];
    if (!links.length) {
      c.at(i, () => {
        c.box(56, 790, 1808, 112, { fill: ink });
        c.icon("route", 88, 818, 56, "background");
        c.text(label, 168, 790, 180, 112, { size: 28, mono: true, color: "background" });
        c.text(topic, 330, 790, 400, 112, { size: 36, bold: true, color: "background" });
        c.text(task, 750, 790, 1090, 112, { size: 28, color: "background" });
      });
      return;
    }
    c.at(i, () => {
      const x = 56 + i * 365;
      c.box(x, 226, 348, 546, { fill: ink, alpha: 0.13 });
      c.badge(icons[i]!, x + 62, 288, 42, ink, true);
      c.text(label, x + 122, 262, 210, 52, { size: 30, mono: true, color: ink });
      c.text(topic, x + 22, 338, 310, 82, { size: 32, bold: true });
      c.text(task, x + 22, 422, 310, 118, { size: 24, color: "muted", top: true });
      let y = 548;
      if (links.length > 3) c.chips(links, x + 8, y, 340, 23);
      else for (const item of links) y = c.chips([item], x + 8, y, 340, 24) + 12;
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
      c.text(label, 640, y + 12, 200, 48, { size: 29, mono: true, color: ink });
      c.text(topic, 840, y + 12, 1000, 48, { size: 35, bold: true });
      c.text(task, 640, y + 62, 1200, 84, { size: 28, color: "muted" });
      c.chips(links, 640, y + 152, 1210, 25);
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
  "worxforge-case": worxforge,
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
