# useClipboard

Copy text from a user action and show success or failure without managing a timer.

## Import

<!--{include:<import-guide>}-->

## Examples

### Copy a link

Call `copy(text)` in a click handler. Clipboard access requires a secure context and browser permission. If access is unavailable, keep the text visible so the user can select it manually.

<!--{include:`basic.md`}-->

### Feedback

`copied` resets after two seconds. Set `timeout` to 0 for persistent feedback. `reset()` clears both feedback fields and ignores pending results. Only the latest copy updates the feedback.

## API

```jsx
const { copy, copied, error, reset } = useClipboard(options);
```

### Options

| Property | Type `(Default)` | Description                                   |
| -------- | ---------------- | --------------------------------------------- |
| timeout  | number `(2000)`  | Milliseconds before clearing success feedback |

### Return values

| Property | Type                                     | Description                            |
| -------- | ---------------------------------------- | -------------------------------------- |
| copy     | (text: string) => Promise&lt;boolean&gt; | Resolve to whether the write succeeded |
| copied   | boolean                                  | Whether the latest write succeeded     |
| error    | Error \| null                            | Most recent write error                |
| reset    | () => void                               | Clear feedback                         |
