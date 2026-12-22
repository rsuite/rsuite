# Delivery zone

Default-export App.tsx accepting ZoneProps from ./types. Use React,
TypeScript and one RSuite v6 Cascader. The host loads the CSS. Use only
React, RSuite and the supplied types.

- Start with no selection and show **Choose zone** as the placeholder.
  Use title as the label, code as the value and areas as the children.
  Paths can have different depths. A numeric code of zero is valid.
- Only leaves are selectable. Clicking a parent reveals its children
  without committing any value. Show the selected leaf label in the picker.
- Call choose exactly once with the numeric leaf code when selected.
  Provide a **Reset** button that clears the picker and calls choose(null)
  once when there was a selection. A subsequent selection must still work.
  Do not call choose on mount or when navigating the tree.
