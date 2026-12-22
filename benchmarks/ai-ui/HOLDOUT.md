# Holdout registration

These 15 tasks were reserved for the second stage. Their IDs, workflows and
observable success conditions were chosen before reviewing pilot answers.
Keep these tasks out of prompts, the Skill, recipes and MCP data. Do not
replace a difficult case after seeing results.

| ID | Workflow | Required evidence |
| --- | --- | --- |
| 006 | Edit an inventory quantity in a Table with NumberInput | Reject negative stock, retain the draft on failure and commit the right SKU exactly once. |
| 007 | Bulk archive filtered tickets with Checkbox and Modal | Preserve selected IDs across pages, exclude locked rows and send no request on cancel. |
| 008 | Server-side sorting and Pagination | Reset the page on sort, ignore an older page response and recover from an empty page. |
| 009 | Edit a billing address in a Drawer and Form | Changing country clears an invalid region, cancelling restores saved data and reopening shows committed changes. |
| 010 | Password confirmation with Form and Schema | Revalidate confirmation when the first field changes, reject a mismatch and support successful resubmission. |
| 011 | A multi-step application with Steps | Block incomplete steps, retain entries when navigating back and send one complete payload on finish. |
| 012 | Assign tags with TagPicker | Keep previously selected labels across remote result changes, reject duplicates and support removing a tag. |
| 013 | Choose a delivery zone with Cascader | Use the supplied field names, disallow incomplete paths and clear the stored ID when reset. |
| 014 | Product search with AutoComplete | Support keyboard selection between two similar labels and distinguish free text from the selected product identifier. |
| 015 | Book an appointment with DatePicker and TimePicker | Enforce working days and hours, clear an unavailable time when the date changes and save the local time. |
| 016 | Choose comparison periods with DateRangePicker | Reject overlapping intervals, allow adjacent ranges and restore both defaults on reset. |
| 017 | Edit a shift with TimeRangePicker | Disallow invalid intervals and retain the last valid range after cancellation. |
| 018 | Move a folder with TreePicker | Exclude the current folder and its descendants, retain the path on failure and commit by ID on retry. |
| 019 | Configure notifications with Toggle and CheckPicker | Preserve channel preferences while disabled and submit only active channels. |
| 020 | Navigate unsaved settings with Tabs and Modal | Cancel keeps the active tab and draft, confirmation discards the draft and switches exactly once. |

Before opening this stage, require 45 attempted pilot slots, at least 13
valid results per group, reproducible controls, a clean isolation review
and a concrete tooling improvement supported by the failures. Freeze the
full task contracts, fixtures and controls before generating any holdout
answers. Run A/B/C with the original data and tools for three trials on
these 15 tasks (135 calls). Evaluate the revised Skill and MCP together as
D on all 20 tasks (60 calls). Report the holdout comparison separately
from the five tasks used to design changes. The campaign ceiling of 240
includes infrastructure failures. Do not add retries to fill gaps.

The [search follow-up](SEARCH-RETEST.md) used nine more calls. The separate
[three-workflow study](TRANSFER.md) then used nine calls for 008, 010 and
013. The [full and compact comparison](COMPACT.md) used eight calls for
006 and 019. These five cases are now exposed. Keep the other ten cases
unseen. The [recipe comparison](RECIPES.md) reserved another eight calls
for four independent workflows. The [MCP discovery study](DISCOVERY.md)
used eight more calls on those same four workflows. The [one-call
comparison](LOOKUP.md) used another eight with fixed queries. The ledger
stands at 95 of 240 calls with 145 remaining. The original 195-call
expansion is closed.
