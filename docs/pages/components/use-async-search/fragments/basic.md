<!--start-code-->

```jsx
import { useAsyncSearch, Input, Button } from 'rsuite';

const cities = ['Berlin', 'Oslo', 'Paris', 'Porto', 'Prague'];

function search({ query, signal }) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      resolve(cities.filter(city => city.toLowerCase().includes(query.toLowerCase())));
    }, 400);

    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true }
    );
  });
}

const App = () => {
  const [query, setQuery] = React.useState('p');
  const { items, loading, error, reload } = useAsyncSearch({ query, search });

  return (
    <>
      <Input aria-label="Search cities" value={query} onChange={setQuery} />
      {error ? (
        <Button onClick={reload}>Try again</Button>
      ) : (
        <p role="status">{loading ? 'Searching…' : items.join(', ') || 'No matches'}</p>
      )}
    </>
  );
};

ReactDOM.render(<App />, document.getElementById('root'));
```

<!--end-code-->
