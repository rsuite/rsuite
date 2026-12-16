<!--start-code-->

```jsx
import { useClipboard, Button } from 'rsuite';

const App = () => {
  const text = 'https://rsuitejs.com/';
  const { copy, copied, error } = useClipboard({ timeout: 2000 });

  return (
    <>
      <code>{text}</code> <Button onClick={() => copy(text)}>Copy link</Button>
      <p role="status">
        {error ? 'Select the link and copy it manually.' : copied ? 'Copied' : ''}
      </p>
    </>
  );
};

ReactDOM.render(<App />, document.getElementById('root'));
```

<!--end-code-->
