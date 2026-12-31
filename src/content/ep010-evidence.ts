export type EvidenceLabel =
  | "Verified fact"
  | "Industry announcement"
  | "Observed trend"
  | "CodeShift's interpretation"
  | "CodeShift's recommendation"
  | "Prediction";

export interface EvidenceItem {
  date: string;
  headline: string;
  fact: string;
  meaning: string;
  source: string;
  label: EvidenceLabel;
  onAir?: boolean;
}

export const EP010_EVIDENCE: EvidenceItem[] = [
  {
    date: "2 Feb",
    headline: "Codex app",
    fact: "OpenAI launches a macOS app for running several agents at once, with skills and scheduled automations.",
    meaning: "The unit of work shifts from one chat to supervising several bounded agents.",
    source: "https://openai.com/index/introducing-the-codex-app/",
    label: "Industry announcement",
    onAir: true,
  },
  {
    date: "5 Feb",
    headline: "Claude Code agent teams",
    fact: "Anthropic introduces agent teams in Claude Code as a research preview with Claude Opus 4.6.",
    meaning: "Multi-agent work enters a mainstream engineering tool.",
    source: "https://www.anthropic.com/news/claude-opus-4-6",
    label: "Industry announcement",
    onAir: true,
  },
  {
    date: "6 Feb",
    headline: "StrongDM software factory",
    fact: "StrongDM publishes its software-factory rules.",
    meaning: "The human role moves toward specifications and evidence.",
    source: "https://factory.strongdm.ai/",
    label: "Industry announcement",
    onAir: true,
  },
  {
    date: "2 Apr",
    headline: "Cursor 3",
    fact: "Cursor rebuilds its interface around agents.",
    meaning: "The IDE becomes a place to supervise and coordinate agents.",
    source: "https://forum.cursor.com/t/cursor-3-new-cursor-interface/156506",
    label: "Industry announcement",
  },
  {
    date: "19 May",
    headline: "Google Antigravity 2.0",
    fact: "Google I/O introduces Antigravity 2.0 subagents, a CLI and an SDK; Gemini 3.5 Flash is announced.",
    meaning: "Subagents and sandboxes become platform features.",
    source:
      "https://developers.googleblog.com/all-the-news-from-the-google-io-2026-developer-keynote/",
    label: "Industry announcement",
    onAir: true,
  },
  {
    date: "28 Jul",
    headline: "MCP 2026-07-28",
    fact: "The MCP specification moves toward stateless requests, extensions and tighter authorization.",
    meaning: "Agent integrations increasingly resemble scalable API integrations.",
    source: "https://blog.modelcontextprotocol.io/posts/2026-07-28/",
    label: "Verified fact",
    onAir: true,
  },
  {
    date: "21 Aug",
    headline: "Anthropic AI-native SDLC",
    fact: "Anthropic publishes an AI-native SDLC playbook across plan, design, build, test, deploy and maintain.",
    meaning: "The operating model expands from coding to the full software lifecycle.",
    source: "https://claude.com/resources/articles/the-ai-native-sdlc-playbook",
    label: "Industry announcement",
  },
  {
    date: "22 Oct",
    headline: "Agent Skills",
    fact: "Anthropic donates Agent Skills to the Agentic AI Foundation.",
    meaning: "Team know-how may become portable across compatible tools.",
    source: "https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation",
    label: "Industry announcement",
  },
  {
    date: "28 Oct",
    headline: "GitHub Copilot app",
    fact: "GitHub Universe introduces a Copilot app covering work from issue to merge.",
    meaning: "The code platform becomes an operating surface for coding agents.",
    source:
      "https://github.blog/news-insights/company-news/github-universe-2026-evolving-every-layer-of-the-stack/",
    label: "Industry announcement",
    onAir: true,
  },
  {
    date: "9 Nov",
    headline: "Claude Fable 5.2 / Mythos 5.2",
    fact: "Anthropic reports capabilities for longer agent runs and coordination across more than 1,000 subagents.",
    meaning:
      "Clear specs and stop conditions become more important; Anthropic's report is vendor-reported.",
    source: "https://www.anthropic.com/claude-fable-and-mythos-5-2",
    label: "Industry announcement",
  },
  {
    date: "17 Nov",
    headline: "Microsoft Ignite / Azure DevOps",
    fact: "Ignite runs 17–20 November. Separately, Copilot Code Review for Azure DevOps becomes generally available.",
    meaning: "Agents reach teams that stay in Azure DevOps.",
    source:
      "https://devblogs.microsoft.com/devops/azure-devops-and-github-start-your-agentic-journey-where-you-are/",
    label: "Verified fact",
    onAir: true,
  },
  {
    date: "11 Dec",
    headline: "GPT-6.3 Astra",
    fact: "The launch page is undated; the OpenAI changelog lists 11 December.",
    meaning: "Longer tasks require clearer specifications and stop conditions.",
    source: "https://learn.chatgpt.com/docs/changelog",
    label: "Verified fact",
    onAir: true,
  },
  {
    date: "21 Dec",
    headline: "Claude Opus 5.6 / Sonnet 5.6",
    fact: "Anthropic publishes Opus 5.6 and Sonnet 5.6 at the same token price as the previous versions.",
    meaning:
      "Capability rises while token price remains stable; verification must scale with autonomy.",
    source: "https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6",
    label: "Industry announcement",
    onAir: true,
  },
];
