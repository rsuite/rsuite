# RSuite AI UI pilot · 2026-12-22

## Decision

Keep the study at five workflows. We used **45 of 240** allowed calls.
All groups fell below the minimum of 13 valid attempts out of 15.
Every search sample was excluded, so these results cannot establish an
overall success rate for the five workflows or a benefit from either tool.
No holdout or revised-tool attempts were run.

The [hook follow-up](#hook-lookup-follow-up) checks both lookup paths
and TypeScript examples. Before another generation study, specify how to
score failed attempts to discover a nonexistent tool. Excluding every
such attempt removed a whole task.

## Results

Each group attempted each task three times. All 35 valid samples were
reviewed for API misuse. Counts below retain the original evaluator.

| Group | Valid / attempted | Compiled | Passed workflow | API misuse | Mean tokens per attempt | Median generation time |
| --- | --- | --- | --- | --- | --- | --- |
| A · Task and types | 12/15 | 11/12 | 11/12 | 1/12 | 37,257 | 89.2 s |
| B · Add Skill and scripts | 12/15 | 12/12 | 11/12 | 0/12 | 95,027 | 105.8 s |
| C · Also add MCP | 11/15 | 11/11 | 11/11 | 0/11 | 104,234 | 92.6 s |

| Task | A | B | C |
| --- | --- | --- | --- |
| Members | 3/3 | 3/3 | 2/2 |
| Registration | 2/3 | 3/3 | 3/3 |
| Search | — | — | — |
| Orders | 3/3 | 2/3 | 3/3 |
| Permissions | 3/3 | 3/3 | 3/3 |

The original grader recorded **33/35** workflow passes. After the
calendar correction described below, a replay of all nine unmodified
order answers changed one result, bringing the reviewed count to
**34/35**. The valid sample counts and expansion decision are unchanged.
The dashes indicate no valid attempts. No models received test feedback.

Every valid B sample ran a Skill lookup. Every valid C sample used MCP.
The CLI recorded 3,342,107 input tokens, including 2,708,197 cached tokens,
and 205,679 output tokens. Search alone accounted for 1,868,533 of
3,547,786 total tokens (52.7%). Usage includes excluded attempts. It does
not measure billed cost.

## Protocol

The pilot covers [five workflows](README.md). We used the local SDK at
`4d3ca5b518421db18da5daa73c4822e9a0c26563` plus the benchmark changes
in this checkout, Codex CLI 0.179.0, `gpt-6.3-astra` at `xhigh`, Node
22.22.3, TypeScript 5.7.3, Playwright 1.56.1 and Chromium 141.0.7390.37.
The local installation used Vite 6.3.5 and rsuite-table 5.19.2. A separate
clean installation with the repository lockfile used Vite 6.4.6 and
rsuite-table 5.19.3. Both installations passed the five reference workflows
and rejected all ten fixed mutations at their intended assertions.

The first four calls used local experiment `6f4b1f570623e497`. Its first C
sample received four MCP approval errors, fell back to scripts and passed
the member workflow. We excluded it from scoring. Experiment
`5bbc633d820a3eac` carried the four reservations and their unchanged
answers forward. We scoped temporary approval settings to the four local
read operations, checked the unchanged A/B arguments and prompt contents,
and verified the next C sample retrieved actual Form, Button and Message
definitions through MCP. The original event logs and source snapshots
remain on the external volume. Each reservation counts once.

## What the pilot exposed

### A public hook name without a callable signature

The pilot's [type generator](../../docs/scripts/generate-types.js) collected both
component and hook IDs, then generated details only for components. The
frozen snapshot had 91 component documents and seven indexed hooks with
zero detail documents. The [human-readable guide](../../docs/pages/components/use-async-search/en-US/index.md)
and [source types](../../src/useAsyncSearch/types.ts) describe a single
options argument, a search callback receiving a context object and a
return value containing `items`. The Skill and MCP both returned 404 for
the exact indexed ID `use-async-search`.

All nine search attempts went outside the prescribed tool set. A sought
unavailable local lookups and found no MCP resources. B and C tried absent
hook scripts after the supported lookups failed to supply details. One B
session also tried MCP discovery, which returned empty lists. We found no
evidence of a reference answer being read. The runner conservatively
excludes the entire attempt even when an extra command failed or returned
nothing. These exclusions reflect tool policy, and differ from the MCP
configuration failure on the first members attempt.

We graded each unchanged, excluded search answer separately with the same
source, TypeScript, bundling and Chromium checks. No repair prompts were
sent. The first failing stages were as follows.

| Excluded diagnostic only | Trial 1 | Trial 2 | Trial 3 |
| --- | --- | --- | --- |
| A | Types | Types | Types |
| B | Types | Types | Types |
| C | Missing first search | Missing first search | Types |

Seven answers guessed incompatible argument or return types. Two compiled
but never triggered the first request. These diagnostics remain outside
the success rates. They point to a testable improvement but cannot establish
how much providing the missing signature would change the success rate.

A useful next check is to resolve every indexed hook through both tool paths
and type-check an independent example with its options, callback and return
shape. Freeze and compare against the current snapshot before crediting any
improvement.

### Component aliases

The second B permissions attempt requested `Col` and received 404.
[grid.json](../../docs/public/react/types/grid.json) includes the definition
under `Col`. The existing script resolved it to a standalone `col` ID.
The workflow passed. A follow-up lookup test should check that requesting a
subcomponent by its public name finds its owning document.

### Optional schema results

The first A registration answer read `errors.name.hasError` and
`errors.email.hasError` directly after `Schema.Model.check`. TypeScript
reported TS18048 for both possibly absent results. The first B and C
answers instead used the Form submission callback and passed the workflow.
A single trial cannot isolate the effect of supplying the Skill.

### Single-calendar order filtering

The third B orders answer used `showOneCalendar` with January and February
as the default months. After the first selection the picker correctly
switched to its February end panel. The original host assumed January 14
was still visible. Three replays reproduced the failure. Native pointer
input in Chromium confirmed that going back one month allowed both dates,
multiple statuses and reset to work. We fixed the host, added a passing
single-calendar control and replayed all nine order answers. Only
`orders-B-3` changed. Its original score is preserved in the raw report.

## Reproduce the review

On the experiment workstation, run `npm run bench:ai -- report --id 5bbc633d820a3eac`.
The local experiment directory contains `report.json`, `report.md`,
`continuation.json`, `orders-replay.json`, the per-sample reviews, and an
`excluded-diagnostic.json` for each search attempt. The pilot accounts
for 45 distinct reservations. Each stored prompt and scored source was
checked against its contract and the first structured answer.

## Hook lookup follow-up

We compared the frozen pilot build and documentation with the updated
checkout using the same seven indexed IDs. A successful lookup had to
return the public hook name, call signature, parameters, return type and
a TypeScript example. We used the existing lookup commands on both sides
and ran MCP over stdio against a local copy of each documentation snapshot.

| Lookup | Frozen pilot | Updated checkout |
| --- | --- | --- |
| Skill `get_component_props.mjs` by exported name | 0/7 | 7/7 |
| MCP `get_component_props` by hook ID | 0/7 | 7/7 |
| MCP `rsuite://hook/{id}` resource | 0/7 | 7/7 |

The new `get_hook` tool and script also returned matching documents for all
seven names and IDs. All seven examples compiled against the public SDK.
We inserted the unmodified `useAsyncSearch` example into a test picker.
It passed the original Chromium checks for debounce, cancellation, stale
responses, selection and clearing. The test supplied the input, debounce
timer and picker. It made no new model calls and cannot measure first-pass
generation improvement. The original scores and expansion decision stand.

The separate [search generation follow-up](SEARCH-RETEST.md) compares
fresh first answers with the original nine search attempts.
