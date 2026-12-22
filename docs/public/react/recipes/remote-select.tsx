import React, { useEffect, useState } from 'react';
import { Button, Input, SelectPicker, useAsyncSearch } from 'rsuite';

export interface Person {
  label: string;
  value: number;
}

export interface RemoteSelectProps {
  search: (query: string, signal: AbortSignal) => Promise<Person[]>;
  choose: (id: number | null) => void;
  debounceMs?: number;
}

export default function RemoteSelect({
  search,
  choose,
  debounceMs = 200
}: RemoteSelectProps): React.ReactElement {
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    const next = text.trim();
    if (!next) return;
    const timer = setTimeout(() => setQuery(next), debounceMs);
    return () => clearTimeout(timer);
  }, [text, debounceMs]);

  const result = useAsyncSearch<Person>({
    query,
    enabled: query !== '',
    search: ({ query, signal }) => search(query, signal)
  });

  return (
    <section aria-label="Find an assignee">
      <Input
        aria-label="Query"
        placeholder="Search by name"
        value={text}
        onChange={value => {
          setText(value);
          // Disable the previous request immediately, including during debounce.
          setQuery('');
          if (selected !== null) {
            setSelected(null);
            choose(null);
          }
        }}
      />
      <SelectPicker
        aria-label="Assignee"
        searchable={false}
        data={result.items}
        loading={result.loading}
        value={selected}
        onChange={id => {
          setSelected(id);
          choose(id);
        }}
      />
      {result.status === 'error' && (
        <p role="alert">
          Search failed. <Button onClick={result.reload}>Retry</Button>
        </p>
      )}
    </section>
  );
}
