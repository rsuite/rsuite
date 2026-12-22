# Pick the recipients of an announcement

Default-export App.tsx receiving AudienceProps from ./types. Use React,
TypeScript and RSuite v6 CheckTreePicker and Button. The host loads CSS.
Use only these libraries and the supplied types.

- Use one cascading CheckTreePicker, initially expanded. Each node has an id,
  a name and optional nested reports. Only leaf IDs can receive messages.
  Initialize from the supplied leaf IDs. Muted leaves must be disabled and
  excluded from the preview and payload.
- Display the current eligible names in tree order in a region labelled
  Recipients. Keep the preview empty for an empty selection.
- Parent selection may exceed the limit. In that case keep all choices,
  show a role="alert" and disable Send until the selection is within the limit.
  Disable Send also for zero recipients.
- Send calls deliver once with unique eligible leaf IDs in ascending numeric
  order, including zero. Only Send can call deliver.
