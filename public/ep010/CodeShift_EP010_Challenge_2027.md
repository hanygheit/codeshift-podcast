# Your First Challenge in 2027

## Two weeks to build Workshop Finder

**Week 1** is for studying and short practice exercises. **Week 2** is for defining requirements and implementing the application with a coding agent such as GitHub Copilot.

Build a small app that lets a learner browse workshops, save a shortlist, book a place and cancel a booking. Use React, ASP.NET Core and EF Core with fictional data. One sample learner and a few workshops are enough.

Use WorxForge as your learning reference. Workshop Finder is a separate two-week CodeShift challenge.

- [WorxForge repository and setup](https://github.com/itworx/WorxForge)
- [Case study and learning plan • pp. 9–10](https://github.com/itworx/WorxForge/blob/main/docs/Whitepaper/WorxForge-Juniors-and-AI-Coding-Agents.pdf)
- [Architecture](https://github.com/itworx/WorxForge/blob/main/docs/architecture.md)
- [Source code](https://github.com/itworx/WorxForge/tree/main/src)

Open Appendix A on page 9 for the learning plan and Appendix B on page 10 for R1–R11. Choose relevant lessons for each day.

## Week 1 • Learn by tracing a request

### Day 1 • C# and OOP

Model a workshop. Explain its ID, date and capacity. Keep saved items separate from bookings.

[R1 • C# fundamentals • Passionate Coders](https://www.youtube.com/watch?v=DZHohhJDjHk&list=PLsV97AQt78NT0H8J71qe7edwRpAirfqOI) · [Types and objects](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/) · [WorxForge.Domain](https://github.com/itworx/WorxForge/tree/main/src/WorxForge.Domain)

### Day 2 • Entity Framework Core

Map a workshop and a saved item. Inspect a migration, store a record and query it from a fresh context.

[R2 • EF Core • DevCreed](https://www.youtube.com/watch?v=I9eMtI_RnUQ&list=PL62tSREI9C-cHV28v-EqWinveTTAos8Pp) · [First EF app](https://learn.microsoft.com/en-us/ef/core/get-started/overview/first-app) · [WorxForge.Infrastructure](https://github.com/itworx/WorxForge/tree/main/src/WorxForge.Infrastructure)

### Day 3 • ASP.NET Core API

Trace GET /workshops from the route through dependency injection to the query and JSON response.

[R3 • ASP.NET Core API • Julio Casal](https://www.youtube.com/watch?v=YbRe4iIVYJk) · [Minimal APIs](https://learn.microsoft.com/en-us/aspnet/core/tutorials/min-web-api?view=aspnetcore-10.0) · [WorxForge.API](https://github.com/itworx/WorxForge/tree/main/src/WorxForge.API)

### Day 4 • Web basics, JavaScript and React

Fetch the workshop list. Show loading, empty and error states. Use a component and a hook to update the view.

[R4 • HTML, CSS and JavaScript • devdojo](https://www.youtube.com/watch?v=_GTMOmRrqkU) · [R5 • Modern JavaScript • Programming with Mosh](https://www.youtube.com/watch?v=NCwa_xi0Uuc) · [R6 • JavaScript for React • PedroTech](https://www.youtube.com/watch?v=m55PTVUrlnA) · [R7 • React components and hooks • JavaScript Mastery](https://www.youtube.com/watch?v=dCLhUialKPQ) · [WorxForge.UI](https://github.com/itworx/WorxForge/tree/main/src/WorxForge.UI)

### Day 5 • GitHub Copilot

Give Copilot a small task with examples. Predict the result, run the checks and explain what changed.

[Quickstart](https://docs.github.com/en/copilot/get-started/quickstart) · [Prompting](https://docs.github.com/en/copilot/concepts/prompting/prompt-engineering) · [Repository instructions](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions)

Day 5 can use a tiny scratch project. Ask Copilot to add an empty-state message to the Day 4 screen. Keep one note per day about what you expected and what happened.

### Days 6–7 • Connect the pieces

Trace one request from React through the API to the database. Explain the data flow in your own words, then revisit one topic you found difficult.

## Week 2 • Requirements and implementation with a coding agent

### Day 8 • Define requirements with your coding agent.

Describe the learner’s goal. Ask the agent for user stories, acceptance criteria and open questions. Agree on the rules and save them in README.md.

[User stories](https://www.agilealliance.org/glossary/user-stories/) · [R8 • Clean Architecture • Milan Jovanović](https://www.youtube.com/watch?v=fe4iuaoxGbA) · [R10 • Git and GitHub • freeCodeCamp.org](https://www.youtube.com/watch?v=RGOj5yH7evk) · [WorxForge architecture](https://github.com/itworx/WorxForge/blob/main/docs/architecture.md)

### Days 9–12 • Build Workshop Finder with GitHub Copilot.

Connect React to an ASP.NET Core API and an EF Core database. Build browsing and saving first, then booking and cancellation. Test each feature as you go.

[R9 • xUnit testing • Nick Chapsas](https://www.youtube.com/watch?v=2Wp8en1I9oQ) · [Integration tests](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0) · [App secrets](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets?view=aspnetcore-10.0) · [WorxForge tests](https://github.com/itworx/WorxForge/tree/main/src/Tests)

### Days 13–14 • Test, document and share.

Run the app from a fresh checkout with fictional data. Check that saving leaves capacity unchanged. Document setup and tests, then push your work to GitHub.

[GitHub workflow](https://docs.github.com/en/get-started/start-your-journey/hello-world) · [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) · [React](https://react.dev/learn) · [R11 • Advanced C# • Passionate Coders (optional)](https://www.youtube.com/playlist?list=PLsV97AQt78NQYhO7NqlBTrJX_Nsk3SmyY)

### Starter prompt for your coding agent

> Help me define Workshop Finder. Ask what “save” and “book” mean before writing code. Draft user stories and acceptance criteria. After we agree, build one feature at a time and run its tests.

### Example for your first commit

Write the agreed stories and acceptance criteria in README.md. For example, if a workshop has eight available places and I save it twice, refreshing should show one saved item, eight available places and no new booking.

### What to demonstrate

- [ ] A new checkout runs locally with documented setup commands and fictional records.
- [ ] Saving twice creates one saved item and leaves availability unchanged.
- [ ] Booking once changes eight places to seven and produces a confirmation.
- [ ] Removing the saved item leaves the booking intact. A cancellation restores eight available places.
- [ ] A unit test covers the business rule and an integration test checks persistence after a refresh.
- [ ] I can trace one request through React, the API and the database and explain a decision I made with my coding agent.

## After Week 2 • Share your project and feedback

Post a GitHub repository link that others can open in the [EP010 YouTube comments](https://youtube.com/live/S9jv0GSSDUo). Include your feedback with the link. A short walkthrough is welcome too. Leave credentials and private data out of the repository.

- **My GitHub repo** — [paste your link]
- **The coding agent helped me most with** — …
- **One thing I had to correct** — …
- **What I’d change about the challenge or my approach** — …

## Map the example to the code

- [Domain objects and messages](https://github.com/itworx/WorxForge/tree/main/src/WorxForge.Domain)
- [Application handlers and validation](https://github.com/itworx/WorxForge/tree/main/src/WorxForge.Core)
- [EF Core and persistence](https://github.com/itworx/WorxForge/tree/main/src/WorxForge.Infrastructure)
- [HTTP endpoints](https://github.com/itworx/WorxForge/tree/main/src/WorxForge.API)
- [React client](https://github.com/itworx/WorxForge/tree/main/src/WorxForge.UI)
- [Automated tests](https://github.com/itworx/WorxForge/tree/main/src/Tests)

WorxForge uses a shared guest profile. Use a clean demo database if you run it. Check its README for SDK versions. Some of the original course examples use older .NET versions.

## The full WorxForge video list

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

The GitHub Copilot guides and additional documentation in this handout are CodeShift supplements. The original resource list illustrates what to study.
