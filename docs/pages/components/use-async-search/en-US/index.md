# useAsyncSearch

Run a search when the query changes and keep only the current request’s results.

## Import

<!--{include:<import-guide>}-->

## Examples

### Cancel outstanding work

Type quickly to replace the pending search. This example simulates a delay locally. For an HTTP request, pass the supplied `signal` to `fetch` and return an array of matching records.

<!--{include:`basic.md`}-->

### Restarting a search

A new query, changed dependency or `reload()` starts a new search. Changing only the callback does not. Include values captured by `search` in `dependencies` when they affect the results. Disabling or unmounting aborts active work. For local text matching, try [useLocaleSearch](/components/use-locale-search/).

## API

```jsx
const { items, status, loading, error, reload } = useAsyncSearch(options);
```

### Options

| Property     | Type `(Default)`                                                       | Description                                           |
| ------------ | ---------------------------------------------------------------------- | ----------------------------------------------------- |
| query \*     | string                                                                 | Controlled search text                                |
| search \*    | ({ query, signal }) => readonly T[] \| PromiseLike&lt;readonly T[]&gt; | Return matches and use the AbortSignal to cancel work |
| dependencies | React.DependencyList                                                   | Additional values that restart the search             |
| enabled      | boolean `(true)`                                                       | Disable to abort the search and clear results         |

### Return values

| Property | Type                                        | Description                                      |
| -------- | ------------------------------------------- | ------------------------------------------------ |
| items    | T[]                                         | Matches, empty while pending, disabled or failed |
| status   | 'idle' \| 'pending' \| 'success' \| 'error' | Current request state                            |
| loading  | boolean                                     | Whether a search is pending                      |
| error    | Error \| null                               | Current failure, if any                          |
| reload   | () => void                                  | Retry the current query                          |
