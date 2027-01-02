/**
 * "Your First Challenge in 2027". Copied from the agreed kit's Challenge.md: change the wording there first.
 * The challenge slides and the episode page both read it from here.
 */
export interface ChallengeLink {
  label: string;
  url: string;
}
export interface ChallengeStep {
  id: string;
  label: string;
  topic: string;
  /** What to learn, as listed for this day in Appendix A of the WorxForge whitepaper. */
  concepts?: string;
  task: string;
  note?: string;
  links: ChallengeLink[];
}

export const EP010_CHALLENGE_START: ChallengeLink[] = [
  {
    label: "WorxForge repository and setup",
    url: "https://github.com/itworx/WorxForge",
  },
  {
    label: "Case study and learning plan • pp. 9–10",
    url: "https://github.com/itworx/WorxForge/blob/main/docs/Whitepaper/WorxForge-Juniors-and-AI-Coding-Agents.pdf",
  },
  {
    label: "Architecture",
    url: "https://github.com/itworx/WorxForge/blob/main/docs/architecture.md",
  },
  {
    label: "Source code",
    url: "https://github.com/itworx/WorxForge/tree/main/src",
  },
];

export const EP010_WEEK_1: ChallengeStep[] = [
  {
    id: "day-1",
    label: "Day 1",
    topic: "C# and OOP",
    concepts: "C# types, control flow, OOP and runtime",
    task: "Model a workshop. Explain its ID, date and capacity. Keep saved items separate from bookings.",
    links: [
      {
        label: "R1 • C# fundamentals",
        url: "https://www.youtube.com/watch?v=DZHohhJDjHk&list=PLsV97AQt78NT0H8J71qe7edwRpAirfqOI",
      },
      {
        label: "Types and objects",
        url: "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/",
      },
      {
        label: "WorxForge.Domain",
        url: "https://github.com/itworx/WorxForge/tree/main/src/WorxForge.Domain",
      },
    ],
  },
  {
    id: "day-2",
    label: "Day 2",
    topic: "Entity Framework Core",
    concepts: "EF Core entities, DbContext, migrations and queries",
    task: "Map a workshop and a saved item. Inspect a migration, store a record and query it from a fresh context.",
    links: [
      {
        label: "R2 • EF Core",
        url: "https://www.youtube.com/watch?v=I9eMtI_RnUQ&list=PL62tSREI9C-cHV28v-EqWinveTTAos8Pp",
      },
      {
        label: "First EF app",
        url: "https://learn.microsoft.com/en-us/ef/core/get-started/overview/first-app",
      },
      {
        label: "WorxForge.Infrastructure",
        url: "https://github.com/itworx/WorxForge/tree/main/src/WorxForge.Infrastructure",
      },
    ],
  },
  {
    id: "day-3",
    label: "Day 3",
    topic: "ASP.NET Core API",
    concepts: "API routing, controllers, dependency injection and request flow",
    task: "Trace GET /workshops from the route through dependency injection to the query and JSON response.",
    links: [
      {
        label: "R3 • ASP.NET Core",
        url: "https://www.youtube.com/watch?v=YbRe4iIVYJk",
      },
      {
        label: "Minimal APIs",
        url: "https://learn.microsoft.com/en-us/aspnet/core/tutorials/min-web-api?view=aspnetcore-10.0",
      },
      {
        label: "WorxForge.API",
        url: "https://github.com/itworx/WorxForge/tree/main/src/WorxForge.API",
      },
    ],
  },
  {
    id: "day-4",
    label: "Day 4",
    topic: "Web basics, JavaScript and React",
    concepts: "Web basics, JavaScript, React components, state and hooks",
    task: "Fetch the workshop list. Show loading, empty and error states. Use a component and a hook to update the view.",
    links: [
      {
        label: "R4 • Web",
        url: "https://www.youtube.com/watch?v=_GTMOmRrqkU",
      },
      {
        label: "R5 • ES6",
        url: "https://www.youtube.com/watch?v=NCwa_xi0Uuc",
      },
      {
        label: "R6 • JS for React",
        url: "https://www.youtube.com/watch?v=m55PTVUrlnA",
      },
      {
        label: "R7 • React",
        url: "https://www.youtube.com/watch?v=dCLhUialKPQ",
      },
      {
        label: "WorxForge.UI",
        url: "https://github.com/itworx/WorxForge/tree/main/src/WorxForge.UI",
      },
    ],
  },
  {
    id: "day-5",
    label: "Day 5",
    topic: "GitHub Copilot",
    concepts: "Task context, clear instructions and examining generated changes",
    task: "Give Copilot a small task with examples. Predict the result, run the checks and explain what changed.",
    note: "Day 5 can use a tiny scratch project. Ask Copilot to add an empty-state message to the Day 4 screen. Keep one note per day about what you expected and what happened.",
    links: [
      {
        label: "Quickstart",
        url: "https://docs.github.com/en/copilot/get-started/quickstart",
      },
      {
        label: "Prompting",
        url: "https://docs.github.com/en/copilot/concepts/prompting/prompt-engineering",
      },
      {
        label: "Repository instructions",
        url: "https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions",
      },
    ],
  },
  {
    id: "days-6-7",
    label: "Days 6–7",
    topic: "Connect the pieces",
    task: "Trace one request from React through the API to the database. Explain the data flow in your own words, then revisit one topic you found difficult.",
    links: [],
  },
];

export const EP010_WEEK_2: ChallengeStep[] = [
  {
    id: "day-8",
    label: "Day 8",
    topic: "Define requirements with your coding agent",
    concepts: "Architecture and Git",
    task: "Describe the learner’s goal. Ask the agent for user stories, acceptance criteria and open questions. Agree on the rules and save them in README.md.",
    links: [
      {
        label: "User stories",
        url: "https://www.agilealliance.org/glossary/user-stories/",
      },
      {
        label: "R8 • Architecture",
        url: "https://www.youtube.com/watch?v=fe4iuaoxGbA",
      },
      {
        label: "R10 • Git",
        url: "https://www.youtube.com/watch?v=RGOj5yH7evk",
      },
      {
        label: "WorxForge architecture",
        url: "https://github.com/itworx/WorxForge/blob/main/docs/architecture.md",
      },
    ],
  },
  {
    id: "days-9-12",
    label: "Days 9–12",
    topic: "Build Workshop Finder with GitHub Copilot",
    concepts: "Tests",
    task: "Connect React to an ASP.NET Core API and an EF Core database. Build browsing and saving first, then booking and cancellation. Test each feature as you go.",
    links: [
      {
        label: "R9 • xUnit",
        url: "https://www.youtube.com/watch?v=2Wp8en1I9oQ",
      },
      {
        label: "Integration tests",
        url: "https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0",
      },
      {
        label: "App secrets",
        url: "https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets?view=aspnetcore-10.0",
      },
      {
        label: "WorxForge tests",
        url: "https://github.com/itworx/WorxForge/tree/main/src/Tests",
      },
    ],
  },
  {
    id: "days-13-14",
    label: "Days 13–14",
    topic: "Test, document and share",
    concepts: "Advanced C#",
    task: "Run the app from a fresh checkout with fictional data. Check that saving leaves capacity unchanged. Document setup and tests, then push your work to GitHub.",
    links: [
      {
        label: "GitHub workflow",
        url: "https://docs.github.com/en/get-started/start-your-journey/hello-world",
      },
      {
        label: "JavaScript",
        url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
      },
      {
        label: "React",
        url: "https://react.dev/learn",
      },
      {
        label: "R11 • Advanced C#",
        url: "https://www.youtube.com/playlist?list=PLsV97AQt78NQYhO7NqlBTrJX_Nsk3SmyY",
      },
    ],
  },
];

export const EP010_STARTER_PROMPT: string =
  "Help me define Workshop Finder. Ask what “save” and “book” mean before writing code. Draft user stories and acceptance criteria. After we agree, build one feature at a time and run its tests.";

export const EP010_FIRST_COMMIT: string =
  "Write the agreed stories and acceptance criteria in README.md. For example, if a workshop has eight available places and I save it twice, refreshing should show one saved item, eight available places and no new booking.";

export const EP010_DEMO_CHECKLIST: string[] = [
  "A new checkout runs locally with documented setup commands and fictional records.",
  "Saving twice creates one saved item and leaves availability unchanged.",
  "Booking once changes eight places to seven and produces a confirmation.",
  "Removing the saved item leaves the booking intact. A cancellation restores eight available places.",
  "A unit test covers the business rule and an integration test checks persistence after a refresh.",
  "I can trace one request through React, the API and the database and explain a decision I made with my coding agent.",
];

export const EP010_COMMENT_TEMPLATE: string =
  "My GitHub repo: [paste your link]\nThe coding agent helped me most with: …\nOne thing I had to correct: …\nWhat I’d change about the challenge or my approach: …";

export const EP010_CODE_MAP: ChallengeLink[] = [
  {
    label: "Domain objects and messages",
    url: "https://github.com/itworx/WorxForge/tree/main/src/WorxForge.Domain",
  },
  {
    label: "Application handlers and validation",
    url: "https://github.com/itworx/WorxForge/tree/main/src/WorxForge.Core",
  },
  {
    label: "EF Core and persistence",
    url: "https://github.com/itworx/WorxForge/tree/main/src/WorxForge.Infrastructure",
  },
  {
    label: "HTTP endpoints",
    url: "https://github.com/itworx/WorxForge/tree/main/src/WorxForge.API",
  },
  {
    label: "React client",
    url: "https://github.com/itworx/WorxForge/tree/main/src/WorxForge.UI",
  },
  {
    label: "Automated tests",
    url: "https://github.com/itworx/WorxForge/tree/main/src/Tests",
  },
];

export const EP010_VIDEOS: ChallengeLink[] = [
  {
    label: "R1 • C# fundamentals • Passionate Coders",
    url: "https://www.youtube.com/watch?v=DZHohhJDjHk&list=PLsV97AQt78NT0H8J71qe7edwRpAirfqOI",
  },
  {
    label: "R2 • EF Core • DevCreed",
    url: "https://www.youtube.com/watch?v=I9eMtI_RnUQ&list=PL62tSREI9C-cHV28v-EqWinveTTAos8Pp",
  },
  {
    label: "R3 • ASP.NET Core API • Julio Casal",
    url: "https://www.youtube.com/watch?v=YbRe4iIVYJk",
  },
  {
    label: "R4 • HTML, CSS and JavaScript • devdojo",
    url: "https://www.youtube.com/watch?v=_GTMOmRrqkU",
  },
  {
    label: "R5 • Modern JavaScript • Programming with Mosh",
    url: "https://www.youtube.com/watch?v=NCwa_xi0Uuc",
  },
  {
    label: "R6 • JavaScript for React • PedroTech",
    url: "https://www.youtube.com/watch?v=m55PTVUrlnA",
  },
  {
    label: "R7 • React components and hooks • JavaScript Mastery",
    url: "https://www.youtube.com/watch?v=dCLhUialKPQ",
  },
  {
    label: "R8 • Clean Architecture • Milan Jovanović",
    url: "https://www.youtube.com/watch?v=fe4iuaoxGbA",
  },
  {
    label: "R9 • xUnit testing • Nick Chapsas",
    url: "https://www.youtube.com/watch?v=2Wp8en1I9oQ",
  },
  {
    label: "R10 • Git and GitHub • freeCodeCamp.org",
    url: "https://www.youtube.com/watch?v=RGOj5yH7evk",
  },
  {
    label: "R11 • Advanced C# • Passionate Coders (optional)",
    url: "https://www.youtube.com/playlist?list=PLsV97AQt78NQYhO7NqlBTrJX_Nsk3SmyY",
  },
];

export interface ChallengeVideo extends ChallengeLink {
  ref: string;
  name: string;
  creator: string;
}
/** A step's links: WorxForge videos by topic and creator, then everything else. */
export const splitLinks = (links: ChallengeLink[]) => {
  const videos: ChallengeVideo[] = [];
  const others: ChallengeLink[] = [];
  for (const link of links) {
    const video = EP010_VIDEOS.find((item) => item.url === link.url);
    if (!video) {
      others.push(link);
      continue;
    }
    const [ref, name, creator] = video.label.split(" • ");
    videos.push({ ...video, ref: ref!, name: name!, creator: creator! });
  }
  return { videos, others };
};
