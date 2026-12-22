# Full and compact component lookups

## Findings · 2026-12-22

**Compact responses used fewer tokens in all four pairs.** Each format
passed three of four workflows under the original evaluator. All eight
answers compiled. All passed when replayed with the stock timing fix
described below. Keep full responses as the default and use compact
lookups when prop types and defaults are sufficient.

| Format | Workflow | Response bytes | Input + output tokens | Excluding cached input | Median CLI time |
| --- | --- | ---: | ---: | ---: | ---: |
| Full | 3/4 | 62,818 | 199,049 | 73,234 | 76.5 s |
| Compact | 3/4 | 18,644 | 131,416 | 61,712 | 63.9 s |
| Reduction | | 70.3% | 34.0% | 15.7% | |

| Workflow and tool | Full → compact tokens | Excluding cached input | Original workflow, full → compact |
| --- | ---: | ---: | --- |
| Stock · Skill | 60,973 → 27,922 | 19,847 → 16,358 | Fail → pass |
| Stock · MCP | 43,602 → 39,912 | 20,224 → 16,536 | Pass → fail |
| Notifications · Skill | 54,417 → 26,167 | 16,361 → 14,658 | Pass → pass |
| Notifications · MCP | 40,057 → 37,415 | 16,802 → 14,160 | Pass → pass |

All 24 tool replies matched the assigned components and the archived
documents in the assigned format. Each stock session received 16,940 or
4,925 bytes. Each notification session received 14,469 or 4,397 bytes.
These are UTF-8 JSON sizes, excluding shell newlines and transport overhead.
There were no environment failures or additional lookups. Manual review
found no misuse of the RSuite APIs in these eight answers.

Both compact Skill sessions batched three scripts in one shell command.
Both full Skill sessions used three separate commands. This affects how
often the CLI processes prior context, so the 34.0% overall reduction
cannot be attributed to the response format alone. MCP used exactly three
calls in every session. Its totals fell 7.6% including cached input and
17.1% excluding it. Two tasks with forced lookups and one trial per cell
give little evidence about costs, speed or success rates on other tasks.

### Stock timing diagnostic

The two failing answers placed Save inside the table. The original host
changed the input and clicked Save in the same JavaScript turn. One answer
submitted the old quantity of 6 after entry of −2. The other still had a
disabled Save button after entry of zero. Both passed with either 50 or
200 ms between actions. All four stock answers also handled invalid input
and committed zero in a separate Playwright check using browser inputs
and clicks in demo mode.

The [host](stock/host.tsx) now allows a paint between entry and Save and
checks that the user can enter a negative draft. The reference now tests
editing inside a table cell and a variant tests editing outside the table.
Both pass. Permitting negative stock or losing the draft on failure still
fails the intended assertion.

Offline replay with the original evaluator reproduced all eight scores.
Replaying the same four stock sources with the revised host yielded four
passes. The notification evaluator was unchanged. The revised results
are diagnostic only. No answer was regenerated and the original scores
remain in the ledger.

### Documentation checks

The [type audit](audit-types.mjs) found 82 discrepancies across 31
documents in the prior snapshot. For example, NumberInput drafts can be
strings and its public value type also allows null. The corrected English
tables generate zero discrepancies among 908 comparable props. The
Chinese tables were updated separately. Of 1,982 documented props, 966
had types outside the supported notation, 37 had unresolved component
types, 13 had unresolved prop names and 58 had unsupported SDK types or
signatures. The audit skips these 1,074 entries.

Across all 91 component documents containing 170 named definitions,
`npm run test:ai-hooks` measured **346,103 → 106,139 bytes** (−69.3%).
Both clients preserved all 1,982 prop names, types, required flags and
documented defaults. Compact output retains the descriptions for
`model`, `onSubmit`, `value` and `onChange`. Omitted required flags mean
false. Hook documents keep their original shape.

### Reproduction

Use `npm run bench:ai -- report --id c2fb4f1e63b3a9fe` on the experiment
workstation. The archive contains the original host, reference, Skill,
MCP source and documents. The run used Codex CLI 0.179.0,
`gpt-6.3-astra` at `xhigh`, TypeScript 5.7.3 and Chromium 141.0.7390.37.
Reservations 64–71 leave 169 of the campaign's 240 calls unused. See
[offline verification](README.md#verify-the-evaluator) for the current
controls and checks that run without a model.

## Protocol registered before generation · 2026-12-22

The [previous study](TRANSFER.md) found the same successes with and without
tools and higher token usage with tools. This comparison isolates response
format within each channel, using the same corrected documentation. It
does not test the old documentation or compare models.

- Use [006](stock/TASK.md) and [019](notifications/TASK.md) from the
  original [registration](HOLDOUT.md). Leave the ten other cases unseen.
  Freeze contracts, fixtures and controls before the first paid call.
- Run one fresh session for each combination of task, tool and format.
  Inventory runs B-full, C-compact, C-full, B-compact. Notifications reverses
  the order. B uses Skill scripts. C uses MCP with the same Skill installed.
  Each must query the three required components once in its assigned format.
  Check actual replies in the raw traces. Report deviations separately.
- Keep the original first-answer grading, isolation, review and stopping
  rules. Show valid workflow passes and all environment failures. No retries,
  repairs or feedback. All eight slots count towards the existing 240-call
  cap. The ledger started this study at 63. The original expansion stays closed.
- Compare UTF-8 response bytes separately from CLI input plus output tokens.
  Include cached input once in totals and report the result of subtracting
  cached input as well. Count usage even for excluded attempts where measured.
  Check median wall time and paired outcomes by task and channel.
  These measurements cannot establish pricing or population success rates.
- Independently test full and compact projections for every indexed document.
  Preserve component names, props, types, required flags and defaults. Keep
  the descriptions of model, onSubmit, value and onChange. Verify that a
  later full lookup is unaffected by an earlier compact lookup.
