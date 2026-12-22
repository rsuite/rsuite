# Department permissions

Default-export App.tsx accepting PermissionProps from ./types. Use React,
TypeScript and RSuite v6. The host supplies CSS. Use only React, RSuite
and the provided types.

- Use one CheckTreePicker expanded by default with cascading selection.
  Initialize from the supplied leaf IDs and disable the specified leaves.
- Selecting a department grants all enabled descendants. Allow removing
  individual leaves. Preserve the selection across popup reopen.
- Show a live RSuite Tree in a region labelled **Granted** with just the
  granted leaves as a flat list. Use original department labels.
- A **Save** button calls save exactly once with an array of unique
  granted leaf IDs. Exclude disabled leaves and parent IDs.
