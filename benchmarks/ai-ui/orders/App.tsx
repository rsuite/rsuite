import React, { useState } from 'react';
import { Table, DateRangePicker, CheckPicker, Button } from 'rsuite';
import type { OrdersProps } from './types';

const statuses = ['Open', 'Paid', 'Refunded'].map(value => ({ label: value, value }));
function day(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export default function App({ orders, month }: OrdersProps): React.ReactElement {
  const [range, setRange] = useState<[Date, Date] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const data = orders.filter(
    ({ placed, status }) =>
      (!range || (day(placed) >= day(range[0]) && day(placed) <= day(range[1]))) &&
      (!selected.length || selected.includes(status))
  );
  const next = new Date(month.getFullYear(), month.getMonth() + 1, 1);
  return (
    <>
      <DateRangePicker defaultCalendarValue={[month, next]} value={range} onChange={setRange} />
      <CheckPicker data={statuses} value={selected} onChange={setSelected} searchable={false} />
      <Button
        onClick={() => {
          setRange(null);
          setSelected([]);
        }}
      >
        Reset
      </Button>
      <Table data={data} rowKey="id" autoHeight>
        <Table.Column width={150}>
          <Table.HeaderCell>Order</Table.HeaderCell>
          <Table.Cell dataKey="id" />
        </Table.Column>
        <Table.Column width={150}>
          <Table.HeaderCell>Status</Table.HeaderCell>
          <Table.Cell dataKey="status" />
        </Table.Column>
      </Table>
    </>
  );
}
