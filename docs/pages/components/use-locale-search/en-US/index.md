# useLocaleSearch

Search local records using language-specific text comparison and complete grapheme boundaries.

## Import

<!--{include:<import-guide>}-->

## Examples

### Match accented text

Search for `cafe` to match `Café`. Keep the `items` array stable between renders. Replace it when the underlying records change so the hook can run a new search.

<!--{include:`basic.md`}-->

### Comparison rules

The default comparison uses the language from `CustomProvider` and base sensitivity. To distinguish accents, set `collatorOptions` to `{ sensitivity: 'accent' }`. Use `dependencies` for values read by `getText` that should restart the search.

## API

```jsx
const { items, status, loading, error, reload } = useLocaleSearch(options);
```

### Options

| Property        | Type `(Default)`                                        | Description                               |
| --------------- | ------------------------------------------------------- | ----------------------------------------- |
| items \*        | readonly T[]                                            | Records to search                         |
| query \*        | string                                                  | Controlled search text                    |
| getText \*      | (item: T) => string                                     | Extract text from a record                |
| match           | 'contains' \| 'startsWith' \| 'endsWith' `('contains')` | Where to match the query                  |
| locale          | string \| readonly string[]                             | Override the provider locale              |
| collatorOptions | Intl.CollatorOptions                                    | Configure locale-sensitive comparisons    |
| dependencies    | React.DependencyList                                    | Additional values that restart the search |
| enabled         | boolean `(true)`                                        | Disable to cancel and clear results       |

### Return values

| Property | Type                                        | Description                 |
| -------- | ------------------------------------------- | --------------------------- |
| items    | T[]                                         | Matching records            |
| status   | 'idle' \| 'pending' \| 'success' \| 'error' | Current search state        |
| loading  | boolean                                     | Whether a search is pending |
| error    | Error \| null                               | Current search error        |
| reload   | () => void                                  | Run the search again        |
