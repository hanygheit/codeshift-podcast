import { useEffect, useState } from "react";
import { Copy, Download, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  EP010_COMMENT_TEMPLATE,
  EP010_CHALLENGE_START,
  EP010_WEEK_1,
  EP010_WEEK_2,
  EP010_CODE_MAP,
  EP010_DEMO_CHECKLIST,
  EP010_FIRST_COMMIT,
  EP010_VIDEOS,
  EP010_STARTER_PROMPT,
  splitLinks,
  type ChallengeLink,
  type ChallengeStep,
} from "@/content/ep010-challenge";

const STORAGE_KEY = "codeshift:ep010:challenge:v1";
const DOWNLOADS = [
  ["Two-page handout (PDF)", "/ep010/CodeShift_EP010_Challenge_2027.pdf"],
  ["Full guide (Markdown)", "/ep010/CodeShift_EP010_Challenge_2027.md"],
  ["All resources (Markdown)", "/ep010/CodeShift_EP010_Resources.md"],
] as const;

function Links({ links }: { links: ChallengeLink[] }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {links.map((link) => (
        <li key={link.url}>
          <a
            className="inline-block py-1 text-teal underline underline-offset-4"
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** One day's links: WorxForge videos by topic and creator, then documentation and code. */
function StudyLinks({ links }: { links: ChallengeLink[] }) {
  const { videos, others } = splitLinks(links);
  return (
    <>
      {videos.length > 0 && (
        <ul className="mt-3 grid gap-2" aria-label="WorxForge videos">
          {videos.map(({ url, ref, name, creator }) => (
            <li key={url}>
              <a
                className="group flex min-h-11 items-center gap-3 rounded-lg border bg-card px-3 py-2 text-sm transition-colors hover:border-teal"
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Play className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                <span>
                  <span className="block font-semibold text-teal group-hover:underline">
                    {name}
                  </span>
                  <span className="text-muted-foreground">
                    {creator} · {ref}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {others.length > 0 && <Links links={others} />}
    </>
  );
}

/** "Your First Challenge in 2027" on the EP010 page. Progress stays in this browser. */
export function Ep010Challenge() {
  const [done, setDone] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved)) setDone(saved.filter((id) => typeof id === "string"));
    } catch {
      // Blocked or damaged storage: start with an empty checklist.
    }
  }, []);

  const save = (next: string[]) => {
    setDone(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setMessage("Progress cannot be saved in this browser.");
    }
  };
  const check = (id: string, label: string) => (
    <label className="flex cursor-pointer items-start gap-3 py-1">
      <input
        type="checkbox"
        className="mt-1 h-5 w-5 shrink-0 accent-primary"
        checked={done.includes(id)}
        onChange={() =>
          save(done.includes(id) ? done.filter((item) => item !== id) : [...done, id])
        }
      />
      <span>{label}</span>
    </label>
  );
  const step = ({ id, label, topic, concepts, task, note, links }: ChallengeStep) => (
    <li key={id} className="border-b py-4">
      <div className="font-semibold">{check(id, `${label} · ${topic}`)}</div>
      <div className="pl-8">
        {concepts && (
          <p className="mb-1 text-sm">
            <span className="font-semibold">WorxForge topics:</span> {concepts}
          </p>
        )}
        <p className="text-sm leading-relaxed text-muted-foreground">{task}</p>
        {note && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{note}</p>}
        <StudyLinks links={links} />
      </div>
    </li>
  );
  const copy = async (text: string, name: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(`${name} copied.`);
    } catch {
      setMessage("Copy is blocked here. Select the text and copy it.");
    }
  };

  return (
    <section id="challenge" className="mt-10 scroll-mt-20 border-t pt-7">
      <p className="eyebrow">Two weeks to build Workshop Finder</p>
      <h2 className="mt-2 text-2xl font-semibold">Your First Challenge in 2027</h2>
      <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">
        Two weeks. Study in Week 1, then define and build a small app with a coding agent in Week 2.
        It lets a learner browse workshops, save a shortlist, book a place and cancel a booking.
        WorxForge is the learning reference. Workshop Finder is a separate project.
      </p>
      <Links links={EP010_CHALLENGE_START} />
      <div className="mt-4 flex flex-wrap gap-3">
        {DOWNLOADS.map(([label, href]) => (
          <Button key={href} asChild variant="outline">
            <a href={href} download>
              <Download /> {label}
            </a>
          </Button>
        ))}
      </div>

      <div className="mt-8 grid gap-x-10 gap-y-8 lg:grid-cols-2">
        <div>
          <h3 className="text-lg font-semibold">Week 1 • Study</h3>
          <ol>{EP010_WEEK_1.map(step)}</ol>
        </div>
        <div>
          <h3 className="text-lg font-semibold">
            Week 2 • Requirements and implementation with a coding agent
          </h3>
          <ol>{EP010_WEEK_2.map(step)}</ol>
          <h3 className="mt-6 text-lg font-semibold">Starter prompt for Day 8</h3>
          <blockquote className="mt-2 rounded-lg border bg-card p-4 leading-relaxed">
            {EP010_STARTER_PROMPT}
          </blockquote>
          <Button
            variant="outline"
            className="mt-3"
            onClick={() => void copy(EP010_STARTER_PROMPT, "Prompt")}
          >
            <Copy /> Copy prompt
          </Button>
          <h3 className="mt-6 text-lg font-semibold">Example for your first commit</h3>
          <p className="mt-2 leading-relaxed text-muted-foreground">{EP010_FIRST_COMMIT}</p>
        </div>
      </div>

      <h3 className="mt-8 text-lg font-semibold">What to demonstrate</h3>
      <ul className="mt-2 max-w-3xl">
        {EP010_DEMO_CHECKLIST.map((item, i) => (
          <li key={item}>{check(`demo-${i + 1}`, item)}</li>
        ))}
      </ul>
      <h3 className="mt-8 text-lg font-semibold">
        After Week 2 • Share your GitHub repo and feedback
      </h3>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        Post a repository link that others can open in the{" "}
        <a
          className="text-teal underline underline-offset-4"
          href="https://youtube.com/live/S9jv0GSSDUo"
          target="_blank"
          rel="noopener noreferrer"
        >
          EP010 YouTube comments
        </a>
        , with your feedback. Leave credentials and private data out of the repository.
      </p>
      <p className="mt-3 max-w-3xl whitespace-pre-line rounded-lg border bg-card p-4 leading-relaxed">
        {EP010_COMMENT_TEMPLATE}
      </p>
      <Button
        variant="outline"
        className="mt-3"
        onClick={() => void copy(EP010_COMMENT_TEMPLATE, "Comment template")}
      >
        <Copy /> Copy comment template
      </Button>

      <details className="mt-6 border-y py-4">
        <summary className="cursor-pointer text-sm font-semibold">
          WorxForge code map and the full video list
        </summary>
        <Links links={EP010_CODE_MAP} />
        <Links links={EP010_VIDEOS} />
      </details>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <Button variant="outline" size="sm" disabled={!done.length} onClick={() => save([])}>
          Reset progress
        </Button>
        <span>Your progress stays in this browser.</span>
        <span role="status">{message}</span>
      </div>
    </section>
  );
}
