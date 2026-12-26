# Connect AI

Give your coding assistant access to React Suite APIs, working examples and design guidance.

## Choose a starting point

| Resource | When to use it |
| --- | --- |
| [MCP server](/guide/mcp-server) | Look up a prop, hook or workflow in your editor. |
| [Agent Skills](/guide/skills) | Teach the agent component selection and common patterns. Install with `npx skills add rsuite/rsuite`. |
| [LLMs.txt](/guide/llms) | Provide a documentation index to clients that read URLs. |
| [Blocks](/resources/blocks) | Try a workflow, then copy its prompt or TypeScript. |

## Connect an MCP client

Install Node.js with npm first. These examples start a local server using npx. Keep any other servers in your configuration and restart the client if necessary.

<!--{include:<ai-setup>}-->

## Add project guidance

[Download DESIGN.md](/react/DESIGN.md) to your project root. Add the following line to your existing `AGENTS.md` or `CLAUDE.md` so the agent knows when to read it.

<!--{include:<ai-rules>}-->

## Try a real task

Open the [member editor](/resources/blocks/?block=member-editor), copy its prompt and ask the agent to connect your save handler. Verify that a failed request keeps the draft open.
