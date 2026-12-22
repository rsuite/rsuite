# Filter orders

Default-export a React TypeScript component in App.tsx with OrdersProps
from ./types. Use RSuite v6 Table, DateRangePicker and CheckPicker. The host
loads CSS. Use only React, RSuite and the provided types.

- Initially show every order ID and status in input order. Start both
  filters empty. Open the calendar at the supplied month. Use the default
  English date format and OK confirmation.
- Combine an inclusive local calendar day range with status membership.
  The end date includes orders through the end of the day. The status
  options are Open, Paid and Refunded. Multiple statuses mean any match.
- Update the table immediately when either filter changes. A **Reset**
  button clears both controls and restores all rows.
