# Find a remote assignee

Default-export App.tsx accepting SearchProps from ./types. Use React,
TypeScript and RSuite v6 (the host provides CSS). Provide a text input
labelled **Query** and an RSuite SelectPicker with its internal search off.
Use useAsyncSearch to fetch the picker data.

- Debounce queries by 200 ms. Do not search on mount or for empty input.
  Pass the query and AbortSignal to search. Ignore obsolete responses,
  including when the source ignores aborts.
- After entering a query, opening the picker should show only the newest
  results. Selecting a result calls choose with its numeric ID.
- Clearing Query clears the results and selection, cancels pending work
  and reports null to choose if a selection existed.
- Use only React, RSuite and the provided types.
