# First attempts on three new workflows

## Findings · 2026-12-22

**All three groups passed the same two tasks.** All nine attempts were
valid. Replaying the unchanged answers reproduced all the TypeScript
diagnostics and browser checks.

| Workflow | A · Task and types | B · Skill | C · Skill and MCP |
| --- | --- | --- | --- |
| Remote pagination | Pass | Pass | Pass |
| Password confirmation | TS18048 | TS18048 | TS18048 |
| Delivery zone | Pass | Pass | Pass |

| Group | Workflow | Mean tokens | Mean excluding cached input | Median generation time | Shell / MCP calls |
| --- | --- | --- | --- | --- | --- |
| A | 2/3 | 12,587 | 12,587 | 61.8 s | 0 / 0 |
| B | 2/3 | 50,457 | 18,270 | 67.3 s | 5 / 0 |
| C | 2/3 | 55,966 | 18,079 | 71.6 s | 0 / 7 |

Every B session ran Skill scripts. Every C session used MCP. One shell
call ran two scripts. The nine attempts used 357,029 input and output
tokens including 210,221 cached input tokens. Excluding cached input, B
and C used about 45% and 44% more tokens per attempt than A. These counts
do not measure billing. A single trial per cell cannot establish relative
success rates or a speed advantage.

### Review

All three pagination answers used a request ID to reject a late response,
reset the page on sorting and kept navigation available on an empty page.

All three form answers read `hasError` and `errorMessage` directly from
field results. The installed `schema-typed` declaration makes every field
in `SchemaCheckResult` optional. This also affected an
[earlier registration attempt](PILOT.md#optional-schema-results). Both
tool groups fetched Form. Its model description was just "Instance of
SchemaModel". Adding optional chaining to those field accesses in separate
in-memory copies let all three compile and pass the browser workflow.
These copies never entered the scores.

Both tool groups fetched a Cascader document listing only string values.
Both recursively converted numeric IDs to strings, then converted the
selection back to a number. A passed numeric IDs through directly.
All handled zero and reset correctly. The conversions are unnecessary.
The data cannot establish why the model chose them.

### Changes after scoring

The [Skill](../../skills/rsuite/SKILL.md) and
[Form data](../../docs/public/react/types/form.json) now cover optional
field results. [Cascader data](../../docs/public/react/types/cascader.json)
now describes numeric values and clearing with `null`. The updated
documents passed checks through both lookup paths and the examples
compiled. We have no fresh model results using these changes.

### Reproduction

Run `npm run bench:ai -- report --id c08439a8c0349ea4` on the experiment
workstation. The archive retains the pre-change Skill, MCP source, type
documents, task contracts and grader. The experiment used Codex CLI
0.179.0, `gpt-6.3-astra` at `xhigh`, TypeScript 5.7.3 and Chromium
141.0.7390.37. Reservations 55–63 leave 177 of the 240 allowed calls.
The raw report, `replay.json` and `optional-results-diagnostic.json`
are stored separately.

## Protocol registered before generation · 2026-12-22

This is a separate exploratory study using the current tools. The original
195-call expansion remains closed. The search follow-up left 186 of 240
calls. Use only nine of those calls here, including infrastructure failures.
The remaining twelve [registered cases](HOLDOUT.md) stay unseen. The three
cases below will no longer qualify as unseen after this study.

| Case | Workflow | Order | Two negative controls |
| --- | --- | --- | --- |
| [008](remote/TASK.md) | Server ordering and pagination | A, B, C | Keep page two when sorting. Accept an older response. |
| [010](confirmation/TASK.md) | Cross-field password validation | B, C, A | Omit revalidation when the password changes. Submit twice. |
| [013](zone/TASK.md) | Delivery zone with custom Cascader data | C, A, B | Lose ID zero. Reset only the visible selection. |

- Run each cell once with a fresh session. Keep all task contracts, SDK,
  model, local documentation, scripts, MCP build and grading code fixed.
  Archive the benchmark and verify all references and controls before
  the first reservation. No retries, repairs or feedback.
- A gets the task and types. Explicitly tell A that no lookups exist to
  avoid the ambiguity observed in the search pilot. B receives the current
  Skill and scripts. C has B's prompt and adds the read-only MCP server.
  Tool availability is the treatment. Record actual use separately.
- Keep the pilot's tool policy. Even unsuccessful probes outside the
  permitted tools count as environment failures. Pause and inspect the
  trace before continuing. Never replace a reservation. Exclude such
  attempts from workflow denominators and show their number.
- Grade the first answer through the static contract, TypeScript, bundle
  and Chromium workflow. Report outcomes per case with counts per group.
  Include recorded generation times and token usage for every measured
  attempt. Review failures and check that passing code uses the required
  components. Report grader issues separately without changing raw scores.
- The question is whether the current tools support these tasks. There
  is no old-tool arm or repeated sampling. Differences cannot isolate the
  hook change or demonstrate a reliable ranking. No result reopens the
  pilot gate or authorizes more calls.
