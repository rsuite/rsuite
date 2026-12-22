# First-pass RSuite UI benchmark

Can a coding assistant deliver a working React + TypeScript screen from a
business task in one attempt? Each task has a public contract (`TASK.md`
and `types.ts`), a reference implementation (`App.tsx`) and a private
evaluation host (`host.tsx`). Only the contract goes into every sample.

| ID | Task | Key workflow checks |
| --- | --- | --- |
| 001 | [members](members/TASK.md) | Filter and page a Table, edit the right member in a Modal, cancel, reject invalid input, retry a failed save. |
| 002 | [registration](registration/TASK.md) | Validate a Form with Schema, check availability and guard against duplicate requests. |
| 003 | [search](search/TASK.md) | Debounce, abort an older request, reject stale results, select and clear an assignee. |
| 004 | [orders](orders/TASK.md) | Combine an inclusive DateRangePicker range with multiple CheckPicker statuses and reset. |
| 005 | [permissions](permissions/TASK.md) | Cascade grants, exclude disabled descendants, reopen and persist only selected leaves. |
| 006 | [stock](stock/TASK.md) | Block invalid drafts, preserve zero after a failed save and retry the right SKU once. |
| 008 | [remote](remote/TASK.md) | Reverse a server sort during pagination, ignore a late response and recover from an empty page. |
| 010 | [confirmation](confirmation/TASK.md) | Revalidate password confirmation on either change, reject mismatches and submit the corrected value once. |
| 013 | [zone](zone/TASK.md) | Navigate a Cascader with custom field names, select ID zero, reset and select a different depth. |
| 019 | [notifications](notifications/TASK.md) | Retain channel selections across Toggle changes and send only available, unique IDs. |
| R1 | [supplier](supplier/TASK.md) | Cancel supplier lookups, retry a failure, filter suspended suppliers and confirm the current choice. |
| R2 | [voucher](voucher/TASK.md) | Validate a quote request, invalidate the ticket on edits and redeem the latest offer once. |
| R3 | [outages](outages/TASK.md) | Match open and overlapping outages by local day and clear dates without dropping the selected sites. |
| R4 | [audience](audience/TASK.md) | Block excessive recipient lists, exclude muted staff and send sorted leaf IDs including zero. |

The pilot covers 001–005. The [new workflow study](TRANSFER.md) covers
008, 010 and 013. The [lookup comparison](COMPACT.md) covers 006 and 019.
The [recipe comparison](RECIPES.md) uses four independent cases R1–R4.
The [MCP discovery study](DISCOVERY.md) reuses those four cases with
optional tool access and no preloaded source.
The [lookup study](LOOKUP.md) compares one and two MCP calls with fixed queries.

## Verify the evaluator

With root dependencies and Playwright Chromium installed, run from the repository root.

```sh
npm run audit:ai-types
npm run test:ai-ui
npm run test:ai-hooks
npm run test:ai-recipes
npm run bench:ai -- verify
npm run bench:ai -- verify --task search --preview
npm run bench:ai-members
npm run bench:ai -- run --suite pilot --dry-run
```

These commands require no model or credentials. CI runs the first five.
On macOS, check the expected external drive with `diskutil info /Volumes/Data`.
Configure its volume UUID once per checkout and set the temporary directory
before running the checks. For a checkout without Git metadata, set
`RSUITE_AI_VOLUME_UUID` instead. It takes precedence over the Git setting.

```sh
git config --local rsuite.aiVolumeUUID '<expected-volume-uuid>'
export TMPDIR=/Volumes/Data/CodexTemp/tmp
```

Browser verification checks the mount point, device location and volume UUID
before writing to the external drive.

Verification requires all fourteen references, a single-calendar orders variant
and a stock editor outside the table to pass. Two fixed mutations per task
must fail at the specified business assertion. Even a type error in a
mutation fails verification. Preview serves references on loopback, with
a separate `#demo` URL for manual interaction. The members alias supports
`-- --preview` too.

The grader checks the source contract, runs TypeScript against this
checkout's RSuite source, bundles in memory with Vite, then runs the workflow
in a fresh offline Chromium context. It records the first failing stage
(`format`, `types`, `build` or `workflow`) or `pass`. A compiled screen
passed both type checking and bundling. A workflow pass requires every
reported check and no uncaught page errors. Testing Library dispatches DOM
events. These checks do not establish visual quality, native pointer
behavior, accessibility conformance or exhaustive correctness. Inspect
suspicious successes manually. The test host shares the candidate's page.

## Verify component and hook lookups

Run `npm --prefix docs run generate-types` after changing a hook signature
or an English component props table.
The generator combines the public TypeScript exports with short usage notes
and examples in [hook-types.js](../../docs/scripts/hook-types.js).
The existing `/api/types/{id}` route serves the generated documents.

`npm run audit:ai-types -- --json` compares generated types against the
public props exported by this checkout, using the TypeScript compiler and
default generic arguments. It checks primitive values, Date, arrays,
tuples, unions of supported types and the first parameter of `onChange`,
`onCascadeChange` and `formatter`. A difference exits with status 1. Read the skip counts
alongside the result. Unresolved exports and properties, free-form type
descriptions and complex signatures remain outside this check. It does
not check translations, runtime behavior, required flags or default values.

`npm run test:ai-hooks` installs the locked MCP build dependencies in a
temporary directory. It checks both Skill and MCP against the same local
snapshot for every indexed component and hook. For component responses
it checks full and compact output, including types, defaults and required
flags, and measures the UTF-8 size of each format. It compiles the Skill's
validation example, a typed Cascader and the hook examples. It also runs
the retrieved async search example through the picker workflow. It does
not query the hosted site.
See the [before-and-after measurements](PILOT.md#hook-lookup-follow-up).

## Verify workflow recipes

The [catalog](../../docs/public/react/recipes/index.json) describes standalone
React TypeScript examples. Search from the repository root without a docs server.
Inspect the summary and fetch the source only for a suitable workflow.

```sh
node skills/rsuite/scripts/find_recipe.mjs --local --code "Table Modal"
node skills/rsuite/scripts/list_recipes.mjs --local --limit 1 "Cancel stale searches as I type"
node skills/rsuite/scripts/list_recipes.mjs --local --limit 1 "下拉框输入时防抖，取消上一次请求"
node skills/rsuite/scripts/get_recipe.mjs --local remote-select --code
```

| Example | Inputs to provide | Workflow |
| --- | --- | --- |
| [member-editor](../../docs/public/react/recipes/member-editor.tsx) | Member records and a save callback that refreshes the records | Filter, page, edit, validate and retry |
| [registration-form](../../docs/public/react/recipes/registration-form.tsx) | Email availability and registration callbacks | Validate before sending and prevent duplicate submission |
| [remote-select](../../docs/public/react/recipes/remote-select.tsx) | Cancellable search and a selection callback | Debounce, cancel stale requests, select and clear |
| [order-filters](../../docs/public/react/recipes/order-filters.tsx) | Orders with local Date values and an optional calendar month | Combine inclusive dates with statuses and reset |
| [tree-permissions](../../docs/public/react/recipes/tree-permissions.tsx) | A department tree, initial and disabled leaf IDs, and a save callback | Cascade, exclude disabled leaves and submit the selected leaf IDs |

`npm run test:ai-recipes` checks the catalog, imports, generated links,
Skill scripts, MCP tools and resources. It compares the returned source
with the TSX files and grades that source using the existing TypeScript,
Vite and Chromium checks. It uses a separate local copy of the docs map
including only the catalog and source files in addition to the API data.
The pilot API snapshot and MCP allowlist exclude recipes. These checks measure example behavior.
They contribute no model attempts or workflow scores.

### Check recipe discovery

Run `node --test benchmarks/ai-ui/recipe-search.test.mjs` for the ranking
tests alone. The [retrieval results](RECIPES.md#recipe-discovery) cover
English and Chinese requests, unsupported requests and the four existing
contracts, with and without API names. The integration test runs the same
[queries](recipe-queries.mjs) through the local Skill, HTTP Skill and MCP
tool. It checks that listing recipes only reads the index.

The Skill and MCP share [one matcher](../../skills/rsuite/scripts/recipe-search.mjs).
When extending the catalog, group synonymous terms under `signals.topics`
and supporting features under `signals.details`. Each group counts once.
Use `signals.phrases` for distinctive expressions that identify a workflow
by themselves. Write normalized lowercase English words or Chinese phrases.
The matcher also accepts literal metadata matches and explicit multiword
API names. Requests consisting entirely of API names require every name.
Ties retain catalog order. The response omits the matching vocabulary.

## Run the local pilot

Live generation uses the signed-in Codex CLI on the configured macOS
workstation and consumes model usage. The runner checks the external volume
and uses `/Volumes/Data/CodexTemp/rsuite-ai-ui` for workspaces, the
campaign ledger, local MCP builds, answers, events and reports. It never
installs a generated dependency or rewrites the reference. The first run
installs the MCP server's locked dependencies and probes its stdio tools.

```sh
export TMPDIR=/Volumes/Data/CodexTemp/tmp
npm run bench:ai -- run --suite pilot
npm run bench:ai -- report
```

For a subset use `run --task members --group A --repeat 1`. The repeat
argument selects trial numbers starting at one. Subsets use the same slots
as a full run. The default model is `gpt-6.3-astra` with `xhigh` effort.
Set `RSUITE_AI_MODEL` and `RSUITE_AI_EFFORT` before starting an experiment
to choose another configuration. Use one configuration across all groups.

| Group | Additional context and tools |
| --- | --- |
| A | No additional RSuite context. |
| B | The complete [Skill](../../skills/rsuite/SKILL.md) and its lookup scripts. |
| C | Everything in B plus the [RSuite MCP server](../../tooling/mcp/README.md). |

The scripts use a local fetch adapter. MCP queries a loopback HTTP server.
Both read the same [JSON snapshot](../../docs/public/react/types), including
missing details. Model shells have no network access. The runner checks
that each group can read its input and cannot read a reference. Sessions
are ephemeral, with plugins, apps, web search, memories and subagents off.
Only C passes temporary, per-tool approval settings to the CLI for the
local RSuite read operations. A denied MCP lookup invalidates the attempt
even if a fallback script succeeds. Reporting rechecks the raw events.
Each response is a single structured `code` field. No compiler feedback,
browser output or repair turn is supplied.

Run one campaign process at a time. Three rounds rotate group order for
each task, giving 45 slots. A slot is reserved before launching the CLI
and skipped on resume. An interrupted reservation counts as an environment
failure. A detected infrastructure or isolation error pauses the run.
Investigate before resuming with the same command. Each reservation counts
towards the 240-call limit, including invalid attempts. Changing a tracked
input, tool version, model or checkout revision blocks continuation of
unfilled slots. Restore the original inputs before resuming. Requests for
already reserved slots display the recorded outcomes without generating.

## Repeat the search comparison

The [search follow-up](SEARCH-RETEST.md) uses its own nine slots and shares
the 240-call ledger with the pilot. An ordinary `run --task search` keeps
the original slots. Preview the order without calling Codex with
`npm run bench:ai -- retest-search --dry-run`.

For the live follow-up run `npm run bench:ai -- retest-search` with the
pilot volume mounted. The baseline requires a completed pilot report and
the frozen search and grading files under its `baseline/benchmarks/ai-ui`
directory. Pilot verification archives the benchmark there. The follow-up
checks the original workspace hash against that archive and the current
SDK, then checks the task files, model, compiler and browser. It skips
reserved attempts on resume. The default
`report` stays pinned to the pilot. Use `report --id` with the follow-up
ID for the comparison.

## Check the three new workflows

Run the following offline checks to verify all three workflows, open one
reference for manual testing or inspect the fixed nine-slot schedule.

```sh
npm run bench:ai -- verify --suite transfer
npm run bench:ai -- verify --task zone --preview
npm run bench:ai -- run --suite transfer --dry-run
```

The live command `npm run bench:ai -- run --suite transfer` uses the same
campaign ledger. It allows one attempt per task and group, with a rotating
starting group. It checks all three references and six mutations before
using the first slot. It does not accept task, group or repeat overrides.
Completed slots are skipped. Use `report --id` with the printed experiment
ID to rebuild the report without generating answers.

## Compare full and compact lookups

Run `npm run bench:ai -- verify --suite compact` for the two references and
their controls. Inspect the eight slots offline with
`npm run bench:ai -- run --suite compact --dry-run`.

The live command `npm run bench:ai -- run --suite compact` consumes up to
eight slots on the same ledger. Each task runs once per channel and format.
Group B must use Skill scripts and group C must use MCP. Both must query
the same three components. Check the actual replies in the traces before
interpreting the [paired results](COMPACT.md). Use `report --id` with the
experiment ID to rebuild the original scores from the saved results.

## Compare paired answers with and without recipes

Run the controls or inspect the eight fixed slots offline.

```sh
npm run bench:ai -- verify --suite recipes
npm run bench:ai -- run --suite recipes --dry-run
```

The live command `npm run bench:ai -- run --suite recipes` reserves up to
eight calls on the same ledger. Both sides use the A sandbox with tool use
forbidden. In this study `api` and `recipe` label the prompt formats.
Both receive the same compact prop reference and any relevant hook signature.
The second format appends one related TSX example. This avoids varying the
number of lookup turns between conditions. The [protocol and results](RECIPES.md)
identify the source for each task. Use `report --id` with the printed ID
to regenerate the report from saved first answers. The complete pairs table
compares workflows only when both attempts were valid. Token comparisons
also require usage measurements on both sides. The group totals include
every recorded measurement, even for an excluded attempt.

## Test optional recipe discovery

Inspect the fixed schedule and run its controls without making a model call.

```sh
npm run bench:ai -- run --suite discovery --dry-run
npm run bench:ai -- verify --suite discovery
```

The live command `npm run bench:ai -- run --suite discovery` reserves at
most eight calls. Both conditions use MCP without the Skill or shell.
The `reference` condition offers the five component and hook tools.
`discovery` also offers `list_recipes` and `get_recipe`. Each condition
uses a separate snapshot. No lookup is required. The harness checks
isolation and archives the benchmark, documents and MCP bundle.

Use `report --id` with the printed ID to inspect the matched workflows
and token counts. The report also shows which recipe searches succeeded,
which sources were retrieved and whether a previously listed source
matched the expected workflow. The JSON records retain queries, result
IDs and source hashes. See the [protocol](DISCOVERY.md) for exclusions.

## Compare one and two recipe calls

Inspect the [fixed protocol](LOOKUP.md) or run its checks without model calls.

```sh
node --test benchmarks/ai-ui/lookup.test.mjs
npm run bench:ai -- run --suite lookup --dry-run
npm run bench:ai -- verify --suite lookup
```

The live command `npm run bench:ai -- run --suite lookup` reserves up to
eight calls. Each pair shares one catalog, the same three recipe tools
and a compact API reference. Split uses `list_recipes` then `get_recipe`.
Direct uses `find_recipe` once. The runner checks that both routes return
the same source before generation and audits the requested method from
CLI events. The previous discovery study keeps its original tool list.

## Review results

`report` selects the latest pilot reservation. `report --id <16-hex-digits>` regenerates an earlier experiment's
`report.json` and `report.md`. The JSON includes metadata and individual
outcomes. Each sample directory retains the prompt, CLI events, source
when available and the first failure. Keep these files local. Review tool
events for isolation and review the code for API misuse. To annotate a
sample, write a separate `review.json` in its directory, for example

```json
{ "apiMisuse": true, "reason": "Passed an event where the callback expects a value" }
```

Record false with a short reason for reviewed samples without misuse.
Missing reviews stay unknown. Infrastructure failures are excluded from
success rates. Token counts add input and output once, with cached input
already included. Times measure CLI wall time. Costs and times include
attempts with measurements, including failed processes. Script and MCP
columns count samples with at least one corresponding call.

See the [pilot results](PILOT.md) for the evidence, exclusions and
limitations of this exploratory run. See [holdout registration](HOLDOUT.md) for the
expansion gate, budget and reserved cases. The later targets are 95%
compiled and 90% workflow success. Reference and mutation results never
contribute to these rates.
