<!--start-code-->

```jsx
import { useLocaleSearch, Input } from 'rsuite';

const places = ['Café Central', 'Café du Port', 'Marché', 'Théâtre'];

const App = () => {
  const [query, setQuery] = React.useState('cafe');
  const { items, loading, error } = useLocaleSearch({
    items: places,
    query,
    locale: 'fr',
    getText: place => place
  });

  return (
    <>
      <Input aria-label="Search places" value={query} onChange={setQuery} />
      <p role="status">
        {error ? 'Search failed' : loading ? 'Searching…' : items.join(', ') || 'No matches'}
      </p>
    </>
  );
};

ReactDOM.render(<App />, document.getElementById('root'));
```

<!--end-code-->
