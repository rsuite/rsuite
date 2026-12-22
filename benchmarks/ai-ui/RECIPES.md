# First attempts with a related recipe

## Findings · 2026-12-22

**One workflow improved and two tied in the three complete pairs.**
The voucher answer compiled and passed only with the recipe. The other
two workflows passed in both conditions. Keep examples available on
request. These results give little reason to add an example to every
prompt for token savings.

| Workflow | Compact API alone | Compact API + recipe | Total token change |
| --- | ---: | ---: | ---: |
| Supplier | Interrupted | Pass · 13,301 | — |
| Voucher | Type error · 13,882 | Pass · 12,476 | −1,406 |
| Outages | Pass · 14,087 | Pass · 13,848 | −239 |
| Audience | Pass · 16,707 | Pass · 17,616 | +909 |

The first supplier session stopped after reservation, before an answer
or usage record was saved. It was never retried. Across all valid
attempts, compilation and workflow passes were 2/3 for API alone and
4/4 with a recipe. The four recipe sessions used 57,241 tokens in all
and had a median CLI time of 30.8 seconds. The comparison below excludes
supplier from both sides.

### Complete pairs

| Context | Compiled | Workflow | Input | Output | Total | Excluding cached input | Median CLI time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Compact API | 2/3 | 2/3 | 34,146 | 10,530 | 44,676 | 44,676 | 69.2 s |
| Compact API + recipe | 3/3 | 3/3 | 35,510 | 8,430 | 43,940 | 43,940 | 31.4 s |

Recipes added 1,364 input tokens and output fell by 2,100 tokens. The
net reduction was **736 tokens (1.6%)**. Reported reasoning tokens,
already included in output, fell from 8,332 to 6,015. All sessions
reported zero cached input. On just the two workflows that passed in
both conditions, total tokens **rose 2.2%** from 30,794 to 31,464.
One attempt per condition leaves the totals sensitive to individual
answers. Timings are descriptive and include variation in CLI latency.

Each pair shared the task and compact API reference. The only addition
was a short instruction and the preselected TSX file. No session used a
tool. This excludes the work of finding and retrieving an example. The
results say little about other tasks, billing or automatic selection.

### Review and changes after scoring

- **Voucher.** The API-only answer typed a named `Form.onSubmit` handler
  as accepting `typeof initialValues | null`. TypeScript rejected it
  with TS2322 because the public callback accepts a nullable record
  without guaranteed fields. The recipe answer used an inline callback.
  This was the only API error found in seven reviews. The English and
  Chinese docs now explain inference and the [Skill](../../skills/rsuite/SKILL.md)
  includes a compiled example using `FormProps['onSubmit']`.
- **Audience.** Both answers converted numeric IDs to strings and
  manually expanded branches. Both preserved zero and sorted the final
  numeric IDs. The frozen docs listed only `string[]` for
  `CheckTreePicker.onCascadeChange`. The SDK also supports numbers.
  The corrected docs and both compact clients explain how this callback
  returns leaf values. The [reference](audience/App.tsx) exercises that
  path. The [type audit](audit-types.mjs) now checks this parameter and
  finds zero differences among 909 comparable props out of 1,982.

All seven unchanged sources reproduced their original grades offline,
including the type error. The documentation changes came after scoring.
Their effect on generation remains unmeasured.

### Reproduction

Run `npm run bench:ai -- report --id 2cdd2cfe27bd3056` with the archived
results on the experiment workstation. Run
`npm run bench:ai -- verify --suite recipes` to check the four references
and eight negative controls offline. The study used Codex CLI 0.179.0,
`gpt-6.3-astra` at `xhigh`, TypeScript 5.7.3 and Chromium 141.0.7390.37.
Reservations 72–79 leave 161 of the 240 calls unused. All ten remaining
[holdouts](HOLDOUT.md) stayed unseen.

## Recipe discovery

After scoring, we compared the archived all-terms filter with the new
ranked search. Both read the same five summaries. The new index adds
groups of related terms for each workflow. Search runs locally and the
clients return only the original summary fields. We checked the first
result against a specified recipe ID, or required an empty list for an
unsupported request.

| [Query set](recipe-queries.mjs) | All terms required | Ranked search |
| --- | ---: | ---: |
| 10 Chinese and 10 English business requests without API names | 0/20 | 20/20 |
| Out-of-scope requests returning no matches | 8/8 | 8/8 |
| R1–R4 contracts from the generation study | 0/4 | 4/4 |
| Same four workflows with setup instructions and API names removed | 0/4 | 4/4 |

These are development checks. The vocabulary was tuned with the queries
in view, and the last two rows describe the same workflows. All four
automatically selected TSX files matched the previously supplied examples
byte for byte. No model was asked to choose, fetch or adapt an example in
this check. The generation scores above still refer to preselected examples.

The local Skill, HTTP Skill and MCP returned identical summaries for all
36 inputs. A single matching summary used 279–312 bytes of UTF-8 JSON,
compared with 1,508 bytes for the whole list. The underlying index grew
from 1,722 to 5,229 bytes. These sizes exclude transport overhead and
source code. See [verification commands](README.md#check-recipe-discovery).

The subsequent [MCP discovery study](DISCOVERY.md) tested optional
lookups during generation with a new matched control group.

## Protocol registered before generation · 2026-12-22

Question: given the same compact API information, does receiving a related
TSX file help a model adapt to new requirements, and how many tokens does
the complete answer cost? This is a separate exploratory study. Leave
the ten unseen [registered workflows](HOLDOUT.md) untouched.

| Independent workflow | Matched source | New requirements | First context |
| --- | --- | --- | --- |
| [Supplier](supplier/TASK.md) | [Remote select](../../docs/public/react/recipes/remote-select.tsx) | Minimum query length, retry, suspended suppliers, deferred confirmation | API |
| [Voucher](voucher/TASK.md) | [Registration](../../docs/public/react/recipes/registration-form.tsx) | Opaque ticket, edits invalidate quotes, explicit redemption | Recipe |
| [Outages](outages/TASK.md) | [Order filters](../../docs/public/react/recipes/order-filters.tsx) | Open-ended intervals, local day overlap, date-only reset | Recipe |
| [Audience](audience/TASK.md) | [Tree permissions](../../docs/public/react/recipes/tree-permissions.tsx) | Custom fields, maximum audience, ascending numeric payload including zero | API |

- Freeze these contracts, reference files, two negative controls per task,
  evaluation code, API data and recipe sources before the first reservation.
  Require all four references to pass and all eight mutations to reach the
  intended browser assertions. Use the existing pilot compiler, browser,
  model, isolation, review and stopping rules.
- Run exactly one fresh session for each task and context. Use the A
  sandbox on both sides. The common prefix contains the contract and
  compact data for each requested component. Form includes model notes.
  The async hook includes its signature and supporting types without its
  example. Append a fixed instruction and the matched, unedited TSX only
  on the recipe side. No tools, searches, other Skill material or feedback.
  Reject tool use on either side. Inspect actual prompts and CLI events.
- Report first-attempt workflow passes and compilation among valid attempts.
  Preserve failures, count environment exclusions separately and show
  discordant pairs. Do not regenerate or repair any answer. Use input plus
  output tokens, including cached input once, and also show totals excluding
  cached input. Report output alone and median CLI wall time. Include
  excluded attempts with usage measurements. Keep replays separate.
- Start at 71 reservations and use at most eight of the 240 total. Keep the
  original expansion closed. This evaluates preselected source as context.
  It cannot establish discovery quality, retrieval cost, billing, population
  success rates or the benefit of the fifth, untested member editor.
