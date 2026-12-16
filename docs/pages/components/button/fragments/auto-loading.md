<!--start-code-->

```jsx
import { Button } from 'rsuite';

const App = () => {
  const [status, setStatus] = React.useState('');

  const save = async () => {
    setStatus('');
    await new Promise(resolve => setTimeout(resolve, 1200));
    setStatus('Saved');
  };

  return (
    <>
      <Button
        type="button"
        appearance="primary"
        autoLoading
        onClick={save}
        onClickError={() => setStatus('Could not save. Please try again.')}
      >
        Save changes
      </Button>
      <p role="status">{status}</p>
    </>
  );
};

ReactDOM.render(<App />, document.getElementById('root'));
```

<!--end-code-->
