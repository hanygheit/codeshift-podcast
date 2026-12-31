import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { AgenticSkillsModel } from "@/components/agentic-skills-model";
import { LearningMap } from "@/components/learning-map";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/learning")({
  head: () => ({
    meta: [
      { title: "Learning Paths for Software Engineers | CodeShift" },
      {
        name: "description",
        content:
          "Explore the skills software engineers need in the AI era and find free learning resources from CodeShift episodes.",
      },
      { property: "og:title", content: "CodeShift Learning Paths" },
      {
        property: "og:description",
        content: "A skills map and free resources for software engineers in the AI era.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/learning" }],
  }),
  component: Learning,
});

function Learning() {
  return (
    <PageShell>
      <header className="mx-auto max-w-6xl px-5 pb-8 pt-12">
        <p className="eyebrow">Learning paths</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">
          Grow your engineering range for the <span className="marker text-primary">AI era</span>.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
          Start with the capabilities modern software work draws on, then explore free courses,
          guides, and references connected to CodeShift episodes.
        </p>
        <a
          href="#learning-maps"
          className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline"
        >
          Browse resources <ArrowRight aria-hidden="true" />
        </a>
      </header>

      <section aria-label="Agentic software engineering skills" className="mx-auto max-w-6xl px-5">
        <AgenticSkillsModel />
      </section>

      <LearningMap />

      <section className="mx-auto max-w-6xl px-5 pb-8">
        <div className="flex flex-col gap-3 rounded-2xl border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Want to learn from the conversations behind these resources?
          </p>
          <Button asChild variant="outline">
            <Link to="/episodes">
              Browse episodes <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </PageShell>
  );
}
