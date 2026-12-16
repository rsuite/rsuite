<!--start-code-->

```jsx
import { EmptyState, Button } from 'rsuite';

const App = () => {
  const [filtered, setFiltered] = React.useState(true);

  if (!filtered) {
    return (
      <>
        <p>All projects · Website redesign · Mobile app</p>
        <Button onClick={() => setFiltered(true)}>Show archived projects</Button>
      </>
    );
  }

  return (
    <EmptyState title="No archived projects" description="Your active projects are hidden.">
      <Button appearance="primary" onClick={() => setFiltered(false)}>
        Clear filter
      </Button>
    </EmptyState>
  );
};

ReactDOM.render(<App />, document.getElementById('root'));
```

<!--end-code-->
