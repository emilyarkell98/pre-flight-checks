AI PR & Spec Alignment Checker

A full-stack developer tool built with C#/.NET, React, TypeScript, and the Anthropic Claude API that checks code diffs against ticket requirements before a pull request is opened.

Why I Built This

For software developers to use during code review, checking the basics of whether the code created matches the acceptance criteria of the ticket—leaving more time for the developer to focus on system design and edge cases.
I built this tool as an automated "pre-flight check" for developers. Before asking a teammate for a review, you can paste in a ticket description and a git diff to verify what requirements are covered, what got missed, and whether any obvious risks slipped through.

Tech Stack

• Backend: C#, ASP.NET Core Minimal API, Anthropic.SDK
• Frontend: React, TypeScript, Vite
• Configuration & Secrets: dotnet user-secrets

What Problem Does This Solve in a Real Engineering Workflow?

• Increases the reliability of the code being shipped and the consistency of the code from individual developers.
• Adds an extra layer of protection while keeping human code reviews in place.
• Decreases the time needed by engineers for reviewing and ensures all code meets a consistent standard.

Why I Made These Specific Architectural Choices?

• Temperature set to 0.0: In Program.cs, temperature is set to 0.0. Temperature sets how creative versus predictable the AI response is. For comparing code to acceptance criteria, consistency across answers and feedback is important, which is why temperature is set low.
• Separate C# backend: I made sure to create a separate C# backend to call Anthropic, because if it were called from the frontend, anyone could use DevTools to extract the API key and run up the Claude bill.
• Strict JSON output: I directed Claude to return a strict JSON structure with predictable fields, which React can then easily map into a clear frontend display, such as the colour-coded badges.
• ASP.NET Core Minimal API: As there is only one endpoint (/api/review), a Minimal API avoids unneeded controller boilerplate, making the codebase lightweight, easy to read, and straightforward to deploy.

What Are the Current Limitations & Trade-Offs?

• Latency on large PRs: For large pull requests, the checks could take a long time, which could interrupt and delay the flow of new code being shipped.
• Diff-only context: The PR checker also doesn't have access to the full codebase and unit tests; therefore, it cannot compare the structure and patterns of the current code and may suggest overlapping unit tests.

How Would I Take This to Production? (Roadmap)

• Give Claude read-only visibility into the wider repository (via tool calling or MCP) so it can check whether new changes align with existing patterns and verify unit test coverage without creating duplicate tests.
• Remove the need to manually copy and paste by connecting directly to GitHub webhooks and issue trackers (such as Jira or GitHub Issues) to trigger reviews automatically when a PR is opened.
• Containerise the frontend and backend with Docker for deployment to Azure, and add authentication so access and API usage are restricted to the engineering team.
• Build an automated test suite of known "ticket vs. diff" scenarios to ensure future prompt or model updates maintain consistent review quality.

Running Locally

1. Backend: cd backend, set Anthropic:ApiKey via dotnet user-secrets, and run dotnet run.
2. Frontend: cd frontend, run npm install && npm run dev, and open http://localhost:5173.
