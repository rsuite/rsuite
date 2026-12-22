# Choose a supplier for a purchase

Default-export a React TypeScript App.tsx accepting SupplierProps from ./types.
Use RSuite v6 Input, SelectPicker, Button and useAsyncSearch. Use only React,
RSuite and the supplied types. The host provides CSS.

- Provide an Input labelled Vendor and one SelectPicker with internal search
  disabled. Search only after 200 ms without typing and at least two trimmed
  characters. Pass the trimmed query and AbortSignal to find. Cancel obsolete
  requests and ignore late replies even when find ignores cancellation.
- On failure show a Retry button that repeats the current search. Options use
  the supplied titles and string codes. Omit suspended suppliers.
- Selecting a supplier is a draft. Disable the Confirm button until there is a
  selection. Any query change immediately invalidates the draft. Only Confirm
  may call confirm, once per click with the selected code, including "0".
