using System.Text.Json;
using Anthropic.SDK;
using Anthropic.SDK.Messaging;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddCors(o => o.AddDefaultPolicy(p => 
    p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();
app.UseCors();

app.MapPost("/api/review", async (ReviewRequest req, IConfiguration config) =>
{
    var apiKey = config["Anthropic:ApiKey"];
    if (string.IsNullOrWhiteSpace(apiKey))
        return Results.Problem("Missing Anthropic:ApiKey in user-secrets.");

    var client = new AnthropicClient(apiKey);

    var prompt = $$"""
        You are a senior software engineer reviewing a Pull Request against its ticket requirements.
        Analyse the ticket and git diff below, and respond ONLY with valid JSON matching this exact schema (no markdown fences):
        {
          "status": "PASS" | "NEEDS_WORK" | "BLOCKED",
          "summary": "1-2 sentence overall assessment",
          "metCriteria": ["list of requirements clearly satisfied by the diff"],
          "missedCriteria": ["list of requirements missing or incomplete"],
          "risks": ["list of potential bugs, edge cases, security issues, or missing tests"]
        }

        TICKET REQUIREMENTS:
        {{req.TicketText}}

        GIT DIFF:
        {{req.GitDiff}}
        """;

    var parameters = new MessageParameters
    {
        Messages = [new Message(RoleType.User, prompt)],
        Model = "claude-sonnet-4-6",
        MaxTokens = 1500,
        Temperature = 0.0m
    };

    var response = await client.Messages.GetClaudeMessageAsync(parameters);
    var rawJson = response.Message.ToString().Trim();

    // Strip accidental markdown code fences if present
    if (rawJson.StartsWith("```"))
    {
        var lines = rawJson.Split('\n');
        rawJson = string.Join('\n', lines.Skip(1).Take(lines.Length - 2));
    }

    var result = JsonSerializer.Deserialize<ReviewResult>(rawJson, new JsonSerializerOptions
    {
        PropertyNameCaseInsensitive = true
    });

    return Results.Ok(result);
});

app.Run();

record ReviewRequest(string TicketText, string GitDiff);
record ReviewResult(string Status, string Summary, List<string> MetCriteria, List<string> MissedCriteria, List<string> Risks);
