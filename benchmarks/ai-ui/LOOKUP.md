# Retrieving a recipe in one or two MCP calls

## Findings · 2026-12-22

**One call used fewer tokens in all three complete pairs.** Each of the six
answers compiled and passed its workflow on the first attempt. For a
specific workflow, use `find_recipe` to fetch a unique match. Keep
`list_recipes` for browsing and `get_recipe` for known IDs.

| Complete pairs | Compiled | Workflow | MCP calls | Input | Output | Total tokens | Excluding cached input | Median CLI time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Split | 3/3 | 3/3 | 6 | 135,976 | 5,250 | 141,226 | 41,357 | 51.3 s |
| Direct | 3/3 | 3/3 | 3 | 100,687 | 4,533 | 105,220 | 39,758 | 42.1 s |

The total fell by **36,006 tokens (25.5%)**. Of that difference, 34,407
tokens were cached input. Excluding cached input, the reduction was
**1,599 tokens (3.9%)**. The difference in median CLI time was 9.2 seconds.
These are measurements of usage and latency. They do not establish a
billing reduction or a change in workflow success rates.

| Workflow | Total tokens, split → direct | Excluding cached input | Reply bytes, split → direct |
| --- | ---: | ---: | ---: |
| [Voucher](voucher/TASK.md) | 44,930 → 33,425 | 13,354 → 12,751 | 2,629 → 2,321 |
| [Outages](outages/TASK.md) | 50,811 → 37,676 | 14,228 → 13,671 | 2,755 → 2,454 |
| [Audience](audience/TASK.md) | 45,485 → 34,119 | 13,775 → 13,336 | 2,327 → 2,048 |

Each matched split session used two separate CLI tool invocations.
Each direct session used one. The final MCP response and TSX source
were identical within each pair. Skipping the intermediate list removed
888 UTF-8 bytes of reply text across the three pairs. Most of the token
difference came from processing prior context across turns. The answers
also varied in length. The search strings and limits came from the
[earlier discovery run](DISCOVERY.md#which-examples-did-the-assistant-choose).

### Supplier exclusion and fix

The split [supplier](supplier/TASK.md) session found `remote-select` but
passed `{"id":"remote-select"}` to `get_recipe`. The frozen server required
`recipeId`, so the model received an error and no source. The benchmark
recorded a protocol exclusion. We kept the 35,513 tokens (13,015 excluding
cached input) and did not retry. In a separate offline check the submitted
answer passed all three browser checks. This diagnostic does not count as
a successful retrieval or enter the paired comparison.

Direct supplier retrieval succeeded and the answer passed with 35,953
tokens (13,460 excluding cached input). Across all four sessions per
condition, split used 176,739 tokens (54,372 excluding cached input) and
direct used 141,173 (53,218 excluding cached input). The retrieval success
counts were three of four and four of four, respectively. The seven valid
answers all passed. No RSuite component or hook misuse was found in review.

After scoring, `get_recipe` gained support for the returned `id` field
alongside the existing `recipeId` spelling. It accepts exactly one.
Replaying the failed arguments against the revised package retrieved the
expected source. We did not rerun model generation with this change.

### Reproduction and limits

Run `npm run bench:ai -- report --id 1206fd73add49f57` on the workstation
with the archives. All twelve recorded MCP replies, including the error,
were reproduced against the frozen server. All seven valid answers
reproduced their scores offline. All four references passed and both
mutations for each task were rejected. See the [offline checks](README.md#compare-one-and-two-recipe-calls).

The client checks cover 36 development queries and the four observed MCP
queries. A unique match returns the same JSON as `get_recipe`. With several
matches or none, `find_recipe` returns only `matches` and does not fetch a
TSX file. One MCP call can still require two HTTP reads for a cold cache.
In a separate package check with all four observed queries and valid IDs,
combined reply text fell from 10,272 to 9,072 bytes. That check uses no
model and includes the supplier source on both sides.

The run used Codex CLI 0.179.0, `gpt-6.3-astra` at `xhigh`, TypeScript
5.7.3 and Chromium 141.0.7390.37. The fixed queries all had unique
matches and the compact API reference was preloaded. These results cannot
predict how often an assistant will choose the tool or need clarification
on a new task. Reservations 88–95 leave 145 calls unused. The remaining
[holdouts](HOLDOUT.md) stayed unseen.

## Protocol registered before generation · 2026-12-22

Does combining search and retrieval reduce the tokens needed for a working
first answer? Compare the same four workflows and actual search strings
from the [optional discovery study](DISCOVERY.md). This is a controlled
test of the lookup method. It cannot measure spontaneous tool choice.

- Use eight fresh sessions with the same model, compact API reference,
  contract, public types, frozen catalog and three allowed MCP recipe tools.
  Withhold hook examples. Disable shell, Skill, network access from the
  workspace, and other lookups. Do not include the recipe ID or TSX in
  the prompts. Supply the same query and vary only the lookup instruction.
- In split sessions require one list_recipes with the observed limit
  followed by get_recipe for the first ID. In direct sessions require one
  find_recipe with the same query. Probe for identical source responses
  before generation. Verify traces against the assigned order, query,
  limit and ID, then compare actual returned code with the archive.
- Run split first for supplier and audience. Run direct first for voucher
  and outages. Use the existing first-answer compiler and browser checks.
  Verify references and both controls per task before making reservations.
  Keep protocol or infrastructure exclusions separate. Never retry or
  repair an answer. Inspect and replay the unchanged sources offline.
- Report compilation and workflow outcomes for complete valid pairs.
  For pairs measured on both sides report input plus output tokens,
  totals excluding cached input, differences per task, median CLI time
  and actual MCP calls. Report reply sizes separately from model usage.
  Keep measured exclusions in the per-condition totals.
- Begin at 87 reservations. Use at most eight more of 240. Keep the ten
  unseen workflows closed. A single trial per condition on known tasks
  cannot establish pricing, generalization or a change in success rate.
