# Edit a member's email

Implement `App.tsx` in React and TypeScript using RSuite v6. Default-export
a component accepting `MembersProps` from `./types`. The host loads the CSS,
owns the member records and supplies updated records after a successful save.
Use only React, RSuite and the provided types. Keep the input records immutable.

- Show names and email addresses in an RSuite Table, in input order. Use
  numbered Pagination with three records per page. Start on page 1.
- Provide a text input labelled **Search members**. Filter all records by
  case-insensitive name substring as the user types. Return to page 1 on
  each query change. Show **No members found** when there are no matches.
- Give each row an **Edit** button. Open a Modal with a labelled **Email**
  input prefilled for that member and **Cancel** and **Save** buttons.
  Cancelling discards changes without calling `onSave`.
- Reject an empty or malformed email before calling `onSave`. Show an
  inline alert (`role="alert"`) in the dialog. A valid address has nonempty
  text before and after a single @, a dot inside the domain and no spaces.
- Call `onSave(id, email)` once per valid submission. If it rejects, show an
  alert in the dialog and keep the draft available for retry. Close on
  success and show the updated email. Keep the current search and page.

Use accessible control names as written above. The page should work with
different member lists and nonconsecutive IDs.
