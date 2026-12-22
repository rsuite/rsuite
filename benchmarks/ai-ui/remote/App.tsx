import React, { useEffect, useState } from 'react';
import { Button, Table, Pagination } from 'rsuite';
import type { InventoryPage, InventoryProps, Order } from './types';

export default function App({ load }: InventoryProps): React.ReactElement {
  const [page, setPage] = useState(1);
  const [order, setOrder] = useState<Order>('asc');
  const [result, setResult] = useState<InventoryPage | null>(null);
  useEffect(() => {
    let current = true;
    load(page, order).then(response => {
      if (current) setResult(response);
    });
    return () => {
      current = false;
    };
  }, [load, order, page]);

  function reverse() {
    setPage(1);
    setOrder(order === 'asc' ? 'desc' : 'asc');
  }

  return (
    <>
      <Button onClick={reverse}>Reverse order</Button>
      <Table
        rowKey="id"
        height={170}
        data={result?.items ?? []}
        renderEmpty={() => (result ? <span>No inventory</span> : null)}
      >
        <Table.Column flexGrow={1}>
          <Table.HeaderCell>Item</Table.HeaderCell>
          <Table.Cell dataKey="name" />
        </Table.Column>
      </Table>
      <Pagination activePage={page} total={result?.total ?? 0} limit={2} onChangePage={setPage} />
    </>
  );
}
