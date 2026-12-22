# Optional recipe discovery through MCP

## Findings · 2026-12-22

**All four discovery sessions searched once, retrieved the expected
source and passed on the first attempt. All four reference sessions
also passed.** The assistant could find a related workflow without
being given the query or recipe ID. This run showed no improvement in
first-attempt success. Keep access optional and test whether combining
search and source retrieval can reduce the number of turns.

The subsequent [controlled comparison](LOOKUP.md) tested this change
using the four queries recorded below.

| Available tools | Compiled | Workflow | MCP calls | Input | Output | Total tokens | Excluding cached input | Median CLI time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Reference | 4/4 | 4/4 | 11 | 161,905 | 9,581 | 171,486 | 60,055 | 48.7 s |
| Discovery | 4/4 | 4/4 | 15 | 200,545 | 7,306 | 207,851 | 58,995 | 48.3 s |

The discovery sessions used **36,365 more tokens (+21.2%)** including
cached input. Removing cached input reverses the direction, a decrease
of **1,060 tokens (1.8%)**. Reported reasoning tokens, already included
in output, fell from 6,004 to 3,699. Both totals include the tool turns
needed to reach the answer. Neither measures billing.

### Which examples did the assistant choose?

| Workflow | Query written by the assistant | Limit | First result and source retrieved | Earlier filter found it |
| --- | --- | ---: | --- | --- |
| [Supplier](supplier/TASK.md) | `useAsyncSearch remote SelectPicker debounced Input` | 3 | [remote-select](../../docs/public/react/recipes/remote-select.tsx) | No |
| [Voucher](voucher/TASK.md) | `Form Schema validation submit button controlled form` | 4 | [registration-form](../../docs/public/react/recipes/registration-form.tsx) | No |
| [Outages](outages/TASK.md) | `DateRangePicker CheckPicker Table` | 5 | [order-filters](../../docs/public/react/recipes/order-filters.tsx) | Yes |
| [Audience](audience/TASK.md) | `CheckTreePicker cascade leaf values disabledItemValues` | 4 | [tree-permissions](../../docs/public/react/recipes/tree-permissions.tsx) | No |

Each search returned a single result. The corresponding source request
started after that result arrived. Replaying the same queries against
the archived all-terms filter returned one match and three empty lists.
This diagnostic tests retrieval only. We did not regenerate applications
with the earlier filter. The [regression test](discovery.test.mjs)
preserves the four queries outside the public catalog.

### Where the token difference came from

Each pair below runs from reference to discovery. A batch is one CLI
`exec` tool invocation containing one or more MCP calls. Reply sizes are
UTF-8 bytes of successful MCP text responses, excluding transport framing.

| Workflow | Total tokens | Excluding cached input | MCP calls | Batches | Reply bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Supplier | 42,706 → 56,161 | 13,119 → 14,123 | 2 → 4 | 2 → 3 | 6,424 → 8,985 |
| Voucher | 45,998 → 43,560 | 14,606 → 13,394 | 2 → 3 | 2 → 2 | 10,403 → 5,970 |
| Outages | 33,465 → 59,848 | 14,535 → 15,241 | 5 → 5 | 1 → 3 | 9,839 → 11,937 |
| Audience | 49,317 → 48,282 | 17,795 → 16,237 | 2 → 3 | 2 → 2 | 11,598 → 12,441 |

Outages accounted for 26,383 of the 36,365 extra tokens. Both sessions
made five MCP calls. The reference session batched all five while the
discovery session used three batches. Reprocessing context across turns
can affect the totals. The assistant also chose which APIs and formats
to request. For example, voucher used full Form props in the reference
session and compact Form props with the recipe. This design cannot
isolate the cost of the TSX alone.

Both audience implementations handled muted leaves, excessive selections
and ID zero. The reference answer converted IDs to strings and expanded
parents itself. The discovery answer used numeric IDs and the
`onCascadeChange` callback shown in the recipe. Both voucher answers used
inline submit callbacks. Code review found no RSuite API misuse in any
of the eight sources.

### Verification and limitations

All four references passed and all eight mutations reached their expected
failures. No live attempt was excluded. All 26 MCP text responses matched
offline replay byte for byte, including the four TSX sources. All eight
unchanged answers reproduced the same compiler and browser results,
with three workflow checks each. The review found no shell calls.

The API names were in the contracts. The four tasks had already informed
[search development](RECIPES.md#recipe-discovery). Even the reference
condition could access hook examples. These results describe optional
recipe access for this model and catalog on four known tasks. They do
not establish generalization, speed gains or a change in success rate.

Run `npm run bench:ai -- report --id 92e2bf8c27e308b7` on the workstation
with the saved results. See the [offline checks](README.md#test-optional-recipe-discovery)
for the fixed schedule and controls. The run used Codex CLI 0.179.0,
`gpt-6.3-astra` at `xhigh`, TypeScript 5.7.3 and Chromium 141.0.7390.37.
Reservations 80–87 leave 153 of 240 calls unused. The ten remaining
[holdouts](HOLDOUT.md) stayed unseen.

## Protocol registered before generation · 2026-12-22

Does making recipes available help an assistant deliver a working screen
on its first attempt? Can it find a relevant source without a prescribed
query or ID? Run one fresh session per condition and workflow on the four
[previously studied tasks](RECIPES.md). Keep the ten unseen workflows closed.

| Task | Expected related source | First condition |
| --- | --- | --- |
| Supplier | remote-select | Reference |
| Voucher | registration-form | Discovery |
| Outages | order-filters | Discovery |
| Audience | tree-permissions | Reference |

- Both conditions see the same task, types and neutral invitation to use
  RSuite MCP tools if helpful. The contracts name required components.
  No Skill, shell, preloaded answers, recipe IDs or search queries are
  supplied. The CLI uses a fresh read-only workspace for every answer.
- Reference offers the five component and hook tools. Discovery adds
  `list_recipes` and `get_recipe`. Use the same MCP build with separate
  HTTP snapshots. Check that the reference snapshot exposes no recipe
  data and that discovery can serve the index and TSX. Verify all four
  reference screens and reject both mutations per task before generation.
- Follow the existing compiler, browser, model, isolation and stopping
  rules. Freeze inputs before the first call. Review the CLI events,
  returned sources and submitted code. Do not repair answers or repeat
  interrupted calls. Report infrastructure exclusions separately.
- Count successful searches and source reads. Compare the first returned
  ID with the expected source. A completed selection requires a source
  read after that ID appeared in results. Count all valid attempts,
  including those skipping tools or picking a different source. Source
  access alone cannot establish which code the model used.
- Compare workflow and compilation among complete valid pairs. For pairs
  with measurements on both sides, compare input plus output tokens,
  totals less cached input, and median CLI time. Retain all measurements
  in per-condition totals. Report actual tool calls. Keep replays separate.
- Start at 79 reservations and use at most eight more of 240. Keep the
  earlier scores separate. These tasks informed the catalog vocabulary.
  This study measures optional access on known tasks, with one answer per
  condition. It cannot estimate performance on unseen requests.
