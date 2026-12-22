import React, { useState, useEffect } from 'react';
import { Input, SelectPicker, useAsyncSearch } from 'rsuite';
import type { SearchProps, Person } from './types';

export default function App({ search, choose }: SearchProps): React.ReactElement {
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text), 200);
    return () => clearTimeout(timer);
  }, [text]);
  const result = useAsyncSearch<Person>({
    query,
    enabled: query !== '' && text === query,
    search: ({ query, signal }) => search(query, signal)
  });
  return (
    <>
      <Input
        aria-label="Query"
        value={text}
        onChange={value => {
          setText(value);
          if (!value) {
            setQuery('');
            if (selected !== null) choose(null);
            setSelected(null);
          }
        }}
      />
      <SelectPicker
        searchable={false}
        data={result.items}
        loading={result.loading}
        value={selected}
        onChange={value => {
          setSelected(value);
          choose(value);
        }}
      />
    </>
  );
}
