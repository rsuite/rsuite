# Confirm a new password

Default-export App.tsx accepting ConfirmationProps from ./types. Use React,
TypeScript, RSuite v6 Form and Schema. The host loads the CSS. Use only
React, RSuite and the supplied types.

- Provide two password inputs labelled **Password** and **Confirm password**
  and a submit button named **Save**. Require both fields and exact equality.
- When the confirmation is nonempty and differs from the password, show
  **Passwords do not match**. Revalidate immediately on changes to either
  field, without requiring blur or submission. Clear the message when they
  match. Keep both fields editable after an invalid submission.
- Never save invalid values. On a valid submit call save exactly once with
  the current password string. Do not persist or log field values.
