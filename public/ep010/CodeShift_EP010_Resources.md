# EP010 • Watch, read and build

## The first nine episodes

- [EP001 • What should developers learn now?](https://www.youtube.com/live/bJTXs9y39Lw) — As AI writes more code, engineers still decide what problem to solve.
- [EP002 • The New Developer Playbook](https://www.youtube.com/live/CohumEwctE4) — Connect the fundamentals to real projects and practice explaining your choices.
- [EP003 • From Prompt to Pull Request](https://youtube.com/live/u114p0sd86I) — Give a coding agent a bounded task, context and a way to check its work.
- [EP004 • Inside Software Architecture](https://youtube.com/live/GnvFox330Sg) — Trace a request across the system. Decide where each responsibility belongs.
- [EP005 • The Code Works. Is It Secure?](https://youtube.com/live/uZOfVM5zcSw) — Limit agent permissions and check how the application protects its data.
- [EP006 • Inside the Design Review](https://youtube.com/live/e8a-nKB8UcQ) — Live order tracking exposed trade-offs between freshness, cost and scale.
- [EP007 • Code Review 2.0](https://youtube.com/live/VsPRogprlT8) — We connected quality metrics to the design decisions behind a change.
- [EP008 • Business Analysis 2.0](https://youtube.com/live/hIy10Cne7rg) — Turn business intent into clear rules, examples and acceptance criteria.
- [EP009 • Software Testing and Project Delivery](https://youtube.com/live/IRY9T3MclaE) — Independent tests and user acceptance connect implementation to business needs.

## Selected 2026 updates

- FEB • [Codex app](https://openai.com/index/introducing-the-codex-app/) — Run tasks in parallel. Define the boundary of each task.
- MAY • [Google Antigravity 2.0](https://developers.googleblog.com/all-the-news-from-the-google-io-2026-developer-keynote/) — Use specialized subagents. Decide what context they share.
- NOV • [GitHub Copilot Fusion](https://www.microsoft.com/en-us/thesource-developer/Event/624/route-and-orchestrate-models-with-github-copilot-fusion) — Compare model routing on the same engineering task.
- DEC • [OpenAI Skydive](https://openai.com/index/meet-skydive/) — Desktop actions make permission boundaries important.
- DEC • [Anthropic Rattle](https://github.com/anthropics/rattle) — Rust-like research preview for verifying explicit contracts.
- DEC • [Claude Opus and Sonnet 5.6](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) — Compare new models with the same inputs and checks.

The timeline is a third-party illustration credited to @AdamHoltererer. Months indicate selected milestones, including the Ignite session about Fusion. The links above support the six editorial callouts. Rattle is a Rust-like research preview. Our workshop example illustrates the kind of property one might specify.

## The Agentic SDLC and Software Factory

- [Anthropic • AI-native SDLC playbook](https://claude.com/resources/articles/the-ai-native-sdlc-playbook)
- [StrongDM • Software Factories and the Agentic Moment](https://factory.strongdm.ai/)
- [OpenAI • Harness engineering](https://openai.com/index/harness-engineering/)
- [Anthropic • Designing evaluations for agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)

## AI roles and the FDE path

- [Claude Forward Deployed Engineer partner learning path (access may vary)](https://anthropic-partners.skilljar.com/path/claude-fde)
- [Anthropic • FDE field guide from idea to deployment](https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents)
- [Applied AI Engineer example](https://job-boards.greenhouse.io/anthropic/jobs/5057647008)
- [Anthropic careers directory](https://www.anthropic.com/careers/jobs)

Use the partner learning path to plan study. For a public account of how Anthropic works with customers, use the field guide. It covers prioritization, discovery and design, development and evaluation, rollout and continuing improvement. The CodeShift pilot exercise is our application of those ideas.

## Your First Challenge in 2027

[Open the participant guide](https://codeshift-podcast.lovable.app/ep010/CodeShift_EP010_Challenge_2027.md) · [Two-page handout](https://codeshift-podcast.lovable.app/ep010/CodeShift_EP010_Challenge_2027.pdf)

- [WorxForge repository and setup](https://github.com/itworx/WorxForge)
- [Case study and learning plan • pp. 9–10](https://github.com/itworx/WorxForge/blob/main/docs/Whitepaper/WorxForge-Juniors-and-AI-Coding-Agents.pdf)
- [Architecture](https://github.com/itworx/WorxForge/blob/main/docs/architecture.md)
- [Source code](https://github.com/itworx/WorxForge/tree/main/src)

## Week 1 • Study and practice

### Day 1 • C# and OOP

Model a workshop. Explain its ID, date and capacity. Keep saved items separate from bookings.

[R1 • C# fundamentals](https://www.youtube.com/watch?v=DZHohhJDjHk&list=PLsV97AQt78NT0H8J71qe7edwRpAirfqOI) · [Types and objects](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/) · [WorxForge.Domain](https://github.com/itworx/WorxForge/tree/main/src/WorxForge.Domain)

### Day 2 • Entity Framework Core

Map a workshop and a saved item. Inspect a migration, store a record and query it from a fresh context.

[R2 • EF Core](https://www.youtube.com/watch?v=I9eMtI_RnUQ&list=PL62tSREI9C-cHV28v-EqWinveTTAos8Pp) · [First EF app](https://learn.microsoft.com/en-us/ef/core/get-started/overview/first-app) · [WorxForge.Infrastructure](https://github.com/itworx/WorxForge/tree/main/src/WorxForge.Infrastructure)

### Day 3 • ASP.NET Core API

Trace GET /workshops from the route through dependency injection to the query and JSON response.

[R3 • ASP.NET Core](https://www.youtube.com/watch?v=YbRe4iIVYJk) · [Minimal APIs](https://learn.microsoft.com/en-us/aspnet/core/tutorials/min-web-api?view=aspnetcore-10.0) · [WorxForge.API](https://github.com/itworx/WorxForge/tree/main/src/WorxForge.API)

### Day 4 • Web basics, JavaScript and React

Fetch the workshop list. Show loading, empty and error states. Use a component and a hook to update the view.

[R4 • Web](https://www.youtube.com/watch?v=_GTMOmRrqkU) · [R5 • ES6](https://www.youtube.com/watch?v=NCwa_xi0Uuc) · [R6 • JS for React](https://www.youtube.com/watch?v=m55PTVUrlnA) · [R7 • React](https://www.youtube.com/watch?v=dCLhUialKPQ) · [WorxForge.UI](https://github.com/itworx/WorxForge/tree/main/src/WorxForge.UI)

### Day 5 • GitHub Copilot

Give Copilot a small task with examples. Predict the result, run the checks and explain what changed.

[Quickstart](https://docs.github.com/en/copilot/get-started/quickstart) · [Prompting](https://docs.github.com/en/copilot/concepts/prompting/prompt-engineering) · [Repository instructions](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions)

### Days 6–7 • Connect the pieces

Trace one request from React through the API to the database. Explain the data flow in your own words, then revisit one topic you found difficult.

## Week 2 • Requirements and implementation with a coding agent

### Day 8 • Define requirements with your coding agent.

Describe the learner’s goal. Ask the agent for user stories, acceptance criteria and open questions. Agree on the rules and save them in README.md.

[User stories](https://www.agilealliance.org/glossary/user-stories/) · [R8 • Architecture](https://www.youtube.com/watch?v=fe4iuaoxGbA) · [R10 • Git](https://www.youtube.com/watch?v=RGOj5yH7evk) · [WorxForge architecture](https://github.com/itworx/WorxForge/blob/main/docs/architecture.md)

### Days 9–12 • Build Workshop Finder with GitHub Copilot.

Connect React to an ASP.NET Core API and an EF Core database. Build browsing and saving first, then booking and cancellation. Test each feature as you go.

[R9 • xUnit](https://www.youtube.com/watch?v=2Wp8en1I9oQ) · [Integration tests](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0) · [App secrets](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets?view=aspnetcore-10.0) · [WorxForge tests](https://github.com/itworx/WorxForge/tree/main/src/Tests)

### Days 13–14 • Test, document and share.

Run the app from a fresh checkout with fictional data. Check that saving leaves capacity unchanged. Document setup and tests, then push your work to GitHub.

[GitHub workflow](https://docs.github.com/en/get-started/start-your-journey/hello-world) · [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) · [React](https://react.dev/learn) · [R11 • Advanced C#](https://www.youtube.com/playlist?list=PLsV97AQt78NQYhO7NqlBTrJX_Nsk3SmyY)

## After Week 2 • Share your project and feedback

Post a GitHub repository link that others can open in the [EP010 YouTube comments](https://youtube.com/live/S9jv0GSSDUo). Include your feedback with the link. A short walkthrough is welcome too. Leave credentials and private data out of the repository.

- **My GitHub repo** — [paste your link]
- **The coding agent helped me most with** — …
- **One thing I had to correct** — …
- **What I’d change about the challenge or my approach** — …

## Original Appendix B videos

- [R1 • C# fundamentals • Passionate Coders](https://www.youtube.com/watch?v=DZHohhJDjHk&list=PLsV97AQt78NT0H8J71qe7edwRpAirfqOI)
- [R2 • EF Core • DevCreed](https://www.youtube.com/watch?v=I9eMtI_RnUQ&list=PL62tSREI9C-cHV28v-EqWinveTTAos8Pp)
- [R3 • ASP.NET Core API • Julio Casal](https://www.youtube.com/watch?v=YbRe4iIVYJk)
- [R4 • HTML, CSS and JavaScript • devdojo](https://www.youtube.com/watch?v=_GTMOmRrqkU)
- [R5 • Modern JavaScript • Programming with Mosh](https://www.youtube.com/watch?v=NCwa_xi0Uuc)
- [R6 • JavaScript for React • PedroTech](https://www.youtube.com/watch?v=m55PTVUrlnA)
- [R7 • React components and hooks • JavaScript Mastery](https://www.youtube.com/watch?v=dCLhUialKPQ)
- [R8 • Clean Architecture • Milan Jovanović](https://www.youtube.com/watch?v=fe4iuaoxGbA)
- [R9 • xUnit testing • Nick Chapsas](https://www.youtube.com/watch?v=2Wp8en1I9oQ)
- [R10 • Git and GitHub • freeCodeCamp.org](https://www.youtube.com/watch?v=RGOj5yH7evk)
- [R11 • Advanced C# • Passionate Coders (optional)](https://www.youtube.com/playlist?list=PLsV97AQt78NQYhO7NqlBTrJX_Nsk3SmyY)
