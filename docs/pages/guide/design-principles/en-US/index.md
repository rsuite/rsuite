# Design principles

React Suite grew out of [enterprise data products](https://github.com/rsuite/rsuite/blob/4.0.0/README.md). People working in these applications often need to spot a difference among hundreds of similar records, make a decision and move on to the next one.

Consider a project access review. An administrator needs to choose a team to review first, decide who can view a report and assign a reviewer. A single click can affect an entire team. A failed save can cost someone several minutes of work.

These seven principles connect interface decisions to component APIs. **People need to see the evidence, anticipate the outcome and keep working. Components should make those behaviors easy to build and reuse.**

## Make differences easy to see

**Decide what people need to compare before deciding how much to show.** To distribute work among reviewers, compare how many people still need a review. To find the team furthest behind, compare the share of each team still waiting.

<!--{include:<compare-teams>}-->

Switching the measure changes which team stands out. Each team stays in the same place, with the original counts alongside the result. Showing just the pending counts, however prominently, would leave readers without the totals they need to judge progress.

- **Give comparable facts a common structure.** Start each row with the name people use to identify it. Use consistent units and precision within a column, and align numbers by their last digit. Keep occasional details such as an audit trail in an expanded row or a separate view.
- **Choose density for the task.** Compact rows help people scan many short values at once. Reading a justification or tapping an action takes more room. Compare the same table at different densities in the [theme builder](/resources/theme-builder/).

Long lists also carry a rendering cost. Fixed-height [Table](/components/table/) rows work well with [virtual scrolling](/guide/optimizing-performance/). If a decision depends on reading each note in full, allow expansion or wrapping and test scrolling with realistic text lengths.

## Keep the work in context

After editing a record on page eight, people often want to check the next row. **Reset the view when the task changes.** Separate three kinds of state so each can change at the right time.

| State | Owner | When to change it |
| --- | --- | --- |
| Current results | The list owns the query, filters, sort order and page | Start a new query on page one. Keep the page while editing a record. |
| Work in progress | The editor owns the draft and validation errors | Discard the draft on cancel. Keep it after a failed save. |
| Saved records | The application identifies each record by a stable ID | Update the record after confirmation, then check whether it still matches the filters. |

Try editing an email on the second page of the [member editor](/resources/blocks/?block=member-editor). The table uses `rowKey="id"` to identify each member. The list manages pagination separately. A stable row key alone cannot remember a page number.

**Explain why a record leaves the view.** In a list filtered by “Pending”, a successful review should remove that row. Report “Lin Ran passed review” and move focus to the next available action. If the last page is now empty, return to the nearest valid page.

## Show who will be affected

“One item selected” could mean one person or a department of hundreds. **Before confirmation, describe the scope in terms of the people or records affected.**

Select the entire Design team, then deselect one member. Fang Wen has an inactive account and cannot gain access through the parent selection.

<!--{include:<access-scope>}-->

With cascading selection, [CheckTreePicker](/components/check-tree-picker/) can represent a group with one parent value. `onChange` supplies the picker value and `onCascadeChange` supplies the expanded leaf values. This example grants access to individuals, so the preview counts eligible members. Inspect the submitted IDs in the [permissions example](/resources/blocks/?block=tree-permissions).

A **team role** has different consequences. Future members inherit it too. Save the team identity and say “Includes people who join later.” Saving a snapshot of the current members would silently change the meaning of the grant.

The same distinction applies to “Select all” in a table. Give “Select 20 on this page” and “Select all 380 matching people” distinct actions and confirmation text.

## Give people a way to recover

**Choose feedback according to what someone can do next.** A query with no matches, a failed request and a permissions problem can all leave an empty list. Each calls for a different response.

| Situation | Feedback | Next action |
| --- | --- | --- |
| Search in progress | Show progress and keep the query visible | Allow more typing and ignore stale responses |
| Successful search with no matches | “No members match these filters” | Offer to clear filters |
| Request failed | “Couldn’t load members” | Retry the current query with the filters intact |
| Access denied | Explain which permission is required | Offer a way to request access or go back |

[useAsyncSearch](/components/use-async-search/) distinguishes request states and discards outdated results. [EmptyState](/components/empty-state/) can show an explanation and a clear-filters button where the results usually appear. A brief notification can confirm success. An error that someone needs to consult while making corrections belongs next to the problem.

On a long form, people also need to find the error. Use [Form.ErrorSummary](/components/form/) to link each problem to its control. The application can focus the summary after a failed submission. Keep focus in the field as the person types a correction. Try an email that is already taken in the [registration form](/resources/blocks/?block=registration-form) and check which values survive.

## Make familiar actions predictable

**Let people carry what they learned from one control to the next.** Opening a list, moving focus, confirming a choice and clearing it are separate actions. Browsing candidates with the arrow keys should leave the assigned reviewer unchanged.

Two people share the name Lin Ran. Search for `design`, select a reviewer and compare the closed field with the value the application receives. Then clear the selection.

<!--{include:<assign-reviewer>}-->

Search matches names and emails. Each option shows both. The application receives a stable numeric ID. `0` identifies a real reviewer and `null` means no selection. A guard such as `if (id)` would silently drop the first reviewer.

Use the same names and event timing for shared concepts while respecting differences in the data. [SelectPicker](/components/select-picker/) handles one choice. [CheckPicker](/components/check-picker/) represents multiple choices as an array. Both accept `defaultValue` for an initial selection or `value` and `onChange` for application control. In controlled mode, the committed selection changes when the application supplies a new value.

Consider a review period in [DateRangePicker](/components/date-range-picker/). `onSelect` reports a day selection, `onOk` reports a click on OK and `onChange` reports a changed range value. To refresh results when the range changes, listen to `onChange`. This covers clearing the range and avoids a request when someone has only picked the start date.

## Customize at the right level

**Keep common uses short and let each special requirement change only the relevant part.** The reviewer picker needs to distinguish namesakes. `renderOption`, `renderValue` and `searchBy` change the option, the selected content and the matching rule independently. The picker still handles popup positioning and keyboard navigation.

| Scope | Start with | Example |
| --- | --- | --- |
| One instance | A prop or render function | Add an email address next to a candidate’s name |
| A group of controls | [Composition](/guide/composition/) | Arrange fields with `Form.Stack` while keeping validation in `Form` |
| A component family | [CustomProvider defaults](/guide/default-props/) | Give workspace inputs and buttons a compact default size and allow local overrides |
| The whole interface | [Themes](/guide/official-themes/) and [CSS variables](/guide/css-variables/) | Use `--rs-text-secondary` for supporting text so it follows the color mode |

[React Suite v6](/guide/migration-v6/) separated form layout into `Form.Stack` and renamed the picker prop `renderMenuItem` to `renderOption`. The first change lets different layouts share validation. The second names the part people want to customize in the vocabulary of selection.

**Before adding an API, ask whether another product could reuse it.** Many products need to control the appearance of an option. Each application decides who can review its own projects.

## Keep the whole task accessible

**Layouts and input methods can change. The information and actions needed to finish the task must remain available.** Follow the path from choosing a reviewer through saving and returning to the original record.

- **With a keyboard**, revisit the reviewer picker. Browse with the arrow keys, select with Enter and close with Esc. Keep focus visible. For a virtualized list, continue past the first screen and select a later record.
- **With a screen reader or high contrast**, check control names, the reason an account is unavailable and the number of people affected. Distinguish focus, selection and disabled states even without color. The [accessibility guide](/guide/accessibility/) covers labels, descriptions and keyboard behavior.
- **On a touch screen**, [DateRangePicker](/components/date-range-picker/) can switch from a popup to a drawer at a narrow width. Inside a dialog, check whether a second overlay obscures the task. Set `responsive={false}` to retain the anchored popup if necessary.
- **In another language or direction**, [localize](/guide/i18n/) dates and messages and leave space for longer labels. Use [logical properties](/guide/rtl/) such as `margin-inline-start` for spacing. Preserve the reading order of emails and IDs.

**Review a complete workflow.** On a narrow screen, find the team with the highest pending share, exclude inactive accounts and choose the reviewer with ID 0. Simulate a failed save and retry. Can the person explain the decision, verify the resulting change and continue to the next record?
