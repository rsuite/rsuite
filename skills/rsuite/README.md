# React Suite Skill

An [Agent Skill](https://agentskills.io/home) that teaches AI assistants how to build UIs with [React Suite](https://rsuitejs.com).

## Install

Using the `skills` CLI:

```bash
npx skills add rsuite/rsuite
```

Supported clients: Claude Code, Cursor, Windsurf, OpenCode, and more.

## What's included

- `SKILL.md` — the skill definition with components, patterns, theming, and best practices
- `scripts/` — Node 18+ scripts to query the public React Suite docs API

## Structure

```
skills/rsuite/
├── SKILL.md
├── README.md
└── scripts/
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

## Inspect component props

Run these commands from the skill directory.

```sh
node scripts/get_component_props.mjs NumberInput --compact
node scripts/get_component_props.mjs Table.Cell --compact
node scripts/get_component_props.mjs Table
```

Compact output keeps types, documented defaults and `isRequired: true`
for required props. It keeps descriptions for `model`, `onSubmit`, `value`,
`onChange` and `onCascadeChange`. Omit `--compact` for full descriptions. A document ID
such as `table` includes its subcomponents. Names such as `Table.Cell` and
`Col` use the `componentNames` map in the documentation index.

## Inspect a hook

Run `node scripts/get_hook.mjs useAsyncSearch` from the skill directory.
`use-async-search` returns the same signature, parameters, return fields,
related types and TypeScript example. Set `RSUITE_BASE_URL` to query a local
documentation site.

## Find a workflow

Search the catalog and fetch the matching component from the skill directory.

```sh
node scripts/find_recipe.mjs --code "Table Modal"
node scripts/list_recipes.mjs --limit 1 "Debounce the lookup and cancel stale requests"
node scripts/list_recipes.mjs --limit 1 "在下拉框输入员工姓名，从服务端查询候选人"
node scripts/get_recipe.mjs remote-select --code
```

`find_recipe.mjs` returns a single matching recipe with its `code`. If
there are multiple matches or none, it returns `{ "matches": [...] }`
with summaries only. Use `get_recipe.mjs` with a selected ID or refine the
query. With `--code`, a non-unique result exits with status 1 and empty stdout.

For summaries only, describe a workflow in English or Chinese to
`list_recipes.mjs`. The script ranks matches locally
using the catalog and returns summaries with component names. A query
consisting of API names requires all of them. No query lists the catalog.
Use a positive integer for `--limit` and put `--` before a query starting
with a dash. If the result is `[]`, look up individual components or hooks.

Omit `--code` to get JSON with the summary
and source. Each TSX file exports its own props and a default component.
Supply the callbacks in those props and load the RSuite stylesheet once.
Set `RSUITE_BASE_URL` for a different docs server. From a repository
checkout, add `--local` to any recipe script to read the files under
`docs/public/react/recipes` without a server.

## Related

- [MCP Server](https://rsuitejs.com/guide/mcp-server)
- [LLMs.txt](https://rsuitejs.com/guide/llms)
- [Agent Skills Specification](https://agentskills.io/home)

## License

MIT
