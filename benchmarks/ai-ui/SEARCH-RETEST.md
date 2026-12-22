# Search generation follow-up

## Findings · 2026-12-22

**All six first answers with the updated tools passed.** All three B
sessions used the Skill scripts. All three C sessions used MCP. Each made
exactly three successful calls, first requesting the `useAsyncSearch`
signature, then the `SelectPicker` and `Input` props. All six passed
TypeScript, bundling and the original browser checks for debounce, request
cancellation, stale responses, selection and clearing.

The old search samples had **no valid denominator** under the tool policy.
The comparison below uses separately checked first answers, including
excluded ones. It does not turn the original missing rate into a measured
zero. The six old B and C answers included four type failures and two
screens that never issued a search request.

| Access | Pilot first answers | New first answers | Mean tokens, pilot → new | Median seconds, pilot → new | Tool calls, pilot → new |
| --- | --- | --- | --- | --- | --- |
| A · Task and types | 0/3 | 0/3 | 118,893 → 178,506 | 201.2 → 231.9 | 23 → 30 |
| B · Skill | 0/3 | 3/3 | 223,652 → 67,707 | 208.9 → 46.2 | 37 → 9 |
| C · Skill and MCP | 0/3 | 3/3 | 280,299 → 64,463 | 211.8 → 48.8 | 57 → 9 |

A received the same prompt in both runs. Each new A session looked for
unavailable tools. The logs showed failed commands and empty discovery
responses. All three were excluded under the original policy. Each
unchanged answer failed TypeScript by treating the hook as a function
that takes a loader instead of a single options object. Across all groups,
the new run yielded **6/6 valid passes** and **6/9 first answers that
passed on inspection**. The corresponding pilot figures were **no valid
samples** and **0/9**.

For B and C together, input plus output fell from 1,511,853 to 396,508
tokens (73.8%). Subtracting cached input from both totals gives 168,625
and 106,386 (36.9% lower). Neither comparison estimates billing. Median
generation time fell from 210.5 to 47.3 seconds. Tool counts include shell
invocations, failed calls and resource discovery. A shell invocation may
run several scripts.

These runs support making the same structured hook data available through
both channels. They give no clear evidence that adding MCP to the Skill
improves success on this task. The search task motivated the changes, so
performance here does not measure generalization to an unseen workflow.

## Reproduction

The baseline was `5bbc633d820a3eac`. The retest was `5c6c64c4d8bb6817`.
Both used Codex CLI 0.179.0 with `gpt-6.3-astra` and `xhigh` effort.
Run `npm run bench:ai -- report --id 5c6c64c4d8bb6817` on the experiment
workstation to regenerate the comparison. The 18 distinct answers were
checked against their recorded hashes. The retest used campaign calls
46–54, leaving 186 of 240. It did not change any original pilot scores.
The 195-call expansion would exceed the remaining allowance and remains
closed.

## Scope and scoring

This follow-up tests a single workflow after adding hook detail documents,
a Skill script and an MCP tool. It uses nine new reservations from the same
240-call campaign. It cannot replace the pilot or qualify the holdout.

- Use the original search task, types, host, SDK, browser, tool sandbox,
  CLI, model and effort. Run three fresh sessions each for A (task and
  types), B (updated Skill) and C (updated Skill and MCP). Rotate group
  order as C/A/B, A/B/C and B/C/A. Do not send feedback or perform repairs.
- Keep the original tool policy. B and C may now run the installed
  `get_hook.mjs`. C may use the new read-only MCP tool. Check actual tool
  output and watch for access to forbidden inputs. Pause on a violation,
  retain the failed reservation and never regenerate the same slot.
- Report workflow success among valid samples. Show a dash for no valid
  samples. Separately inspect all original answers, including excluded
  ones for which the tool events show no outside information or feedback.
  Verify the answer hash and preserve the original score. Never count an
  excluded answer as valid.
- Count input and output tokens once per attempt, including cached input
  and excluded attempts. Report median CLI time. A is a contemporaneous
  control. Compare B and C with their respective pilot attempts and
  with one another. Three trials on one task are exploratory.

Each run uses the local documentation snapshot. The new treatment changes
the Skill text, scripts, hook data and tool surface together. It cannot
isolate the contribution of any one change.
