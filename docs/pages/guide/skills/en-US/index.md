# Agent Skills

Enable AI assistants to build UIs with React Suite using [Agent Skills](https://agentskills.io/home).

## What are Skills?

Agent Skills are a portable format that gives AI assistants deep, structured knowledge of a library — components, patterns, theming, and best practices. When the skill is active, the assistant automatically follows React Suite conventions instead of guessing.

## Installation

Install the React Suite skill with the `skills` CLI:

```bash
npx skills add rsuite/rsuite
```

Supported clients include Claude Code, Cursor, Windsurf, OpenCode, and any tool that understands the Agent Skills format.

## Usage

Skills are discovered automatically by your AI assistant once installed. You can also invoke the skill explicitly:

```
/rsuite
```

Then ask your assistant to:

- Build pages and components with React Suite
- Compose forms with `Form`, `Form.Control`, and `Schema`
- Customize themes via CSS variables (`--rs-*`)
- Switch between light, dark, and high-contrast modes
- Wire `CustomProvider` for i18n and RTL

For richer, real-time component data use the [MCP Server](/guide/mcp-server) alongside the skill.

## What's Included

- **Component guidance** — when to use `Button`, `Form`, `Table`, `DatePicker`, `Dropdown`, `Message`, and the rest of the 80+ components
- **Composition patterns** — `as` prop, `render*` subpart overrides, `CustomProvider` for global config
- **Theming** — CSS variables, dark mode, custom colors, `classPrefix`
- **Form handling** — `Schema` validation, `Form.Group`, `Form.Control`
- **Icons** — integrating `@rsuite/icons`
- **Do / Don't rules** to avoid common pitfalls

## Structure

```
skills/rsuite/
├── SKILL.md                        # Main skill definition
├── README.md
└── scripts/                        # Utility scripts (Node 18+)
    ├── list_components.mjs
    ├── compact.mjs
    ├── get_component_props.mjs
    ├── list_hooks.mjs
    ├── get_hook.mjs
    ├── list_recipes.mjs
    ├── find_recipe.mjs
    ├── get_recipe.mjs
    ├── recipe-search.mjs
    ├── recipe-search.d.mts
    ├── recipes.mjs
    └── search_components.mjs
```

From the skill directory, run `node scripts/get_component_props.mjs Col --compact`
for a short prop reference. Omit `--compact` to include every description.
The script also accepts nested names such as `Table.Cell`.

Run `node scripts/get_hook.mjs useAsyncSearch` to
read the signature, related types and TypeScript example. The script also
accepts the ID `use-async-search` from `list_hooks.mjs`.

## Find a workflow

Describe the workflow in English or Chinese to search the
[recipe catalog](/react/recipes/index.json). Run this command from the skill directory.

```bash
node scripts/find_recipe.mjs "Edit a row in a dialog without losing the current page"
```

A unique match returns the summary and its TSX in `code`. Otherwise
`matches` lists candidates, or is empty if none fit. Add `--code` to print
only TSX. This option requires a unique result.

To browse summaries before choosing an ID, use two commands.

```bash
node scripts/list_recipes.mjs --limit 1 "Edit a row in a dialog without losing the current page"
node scripts/get_recipe.mjs member-editor --code
```

The first command returns the highest ranked summary and its component
names. Omit `--limit` to see all matches. Use `"Table Modal"` as the query
when the recipe must use both components. If nothing fits, look up the
individual components or hooks.

Each recipe is a standalone TSX file. The member editor expects a list of
members and an asynchronous `onSave(id, email)` callback. Update the list
on success. Reject the promise to keep the draft open for retry. Omit
`--code` to get the source and its description as JSON.

## Related Documentation

- [MCP Server](/guide/mcp-server) — Real-time component docs for AI assistants
- [LLMs.txt](/guide/llms) — Full documentation in LLM-ready format
- [Agent Skills Specification](https://agentskills.io/home)
- [Claude Agent Skills](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- [Cursor Skills](https://cursor.com/docs/context/skills)
- [OpenCode Skills](https://opencode.ai/docs/skills)
