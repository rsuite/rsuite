import React, { useEffect, useState } from 'react';
import { Button, Input, SelectPicker, useAsyncSearch } from 'rsuite';
import type { Supplier, SupplierProps } from './types';

export default function App({ find, confirm }: SupplierProps): React.ReactElement {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [code, setCode] = useState<string | null>(null);
  useEffect(() => {
    if (input.trim().length < 2) return;
    const timer = setTimeout(() => setQuery(input.trim()), 200);
    return () => clearTimeout(timer);
  }, [input]);
  const search = useAsyncSearch<Supplier>({
    query,
    enabled: !!query,
    search: ({ query, signal }) => find(query, signal)
  });
  const data = search.items
    .filter(item => !item.suspended)
    .map(item => ({
      value: item.code,
      label: item.title
    }));
  return (
    <>
      <Input
        aria-label="Vendor"
        value={input}
        onChange={text => {
          setInput(text);
          setQuery('');
          setCode(null);
        }}
      />
      {search.status === 'error' && <Button onClick={search.reload}>Retry</Button>}
      <SelectPicker searchable={false} data={data} value={code} onChange={setCode} />
      <Button disabled={code === null} onClick={() => code !== null && confirm(code)}>
        Confirm
      </Button>
    </>
  );
}
