# Review maintenance outages

Default-export App.tsx accepting CoverageProps from ./types. Use React,
TypeScript and RSuite v6 DateRangePicker, CheckPicker, Table and Button.
Use no other imports except the provided types. The host loads CSS.

- Initially list all outage references and sites in input order. Open the
  calendar at month using the default English format and OK confirmation.
- Keep outages overlapping the selected dates on at least one local calendar
  day. Include both boundaries, outages spanning the entire range and partial
  days. A null end means the outage is still open.
- Combine the range with a multi-select site filter. Show all sites when none
  are selected. Every site must remain available even if it currently has no
  matching outages. Recompute immediately on either change.
- A Clear dates button clears only the date range, preserving selected sites.
