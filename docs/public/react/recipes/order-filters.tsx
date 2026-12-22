import React, { useState } from 'react';
import { Button, CheckPicker, DateRangePicker, Table } from 'rsuite';

export interface Order {
  id: string;
  placed: Date;
  status: string;
}

export interface OrderFiltersProps {
  orders: readonly Order[];
  month?: Date;
}

// Compare local calendar dates so the entire last day is included even across DST.
function day(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export default function OrderFilters({
  orders,
  month = new Date()
}: OrderFiltersProps): React.ReactElement {
  const [range, setRange] = useState<[Date, Date] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const statuses = Array.from(new Set(orders.map(order => order.status)), value => ({
    label: value,
    value
  }));
  const start = range ? day(range[0]) : -Infinity;
  const end = range ? day(range[1]) : Infinity;
  const rows = orders.filter(({ placed, status }) => {
    const date = day(placed);
    return date >= start && date <= end && (!selected.length || selected.includes(status));
  });

  return (
    <section aria-label="Orders">
      <DateRangePicker
        aria-label="Order dates"
        defaultCalendarValue={[month, new Date(month.getFullYear(), month.getMonth() + 1, 1)]}
        value={range}
        onChange={setRange}
      />
      <CheckPicker
        aria-label="Status"
        data={statuses}
        value={selected}
        onChange={setSelected}
        searchable={false}
      />
      <Button
        onClick={() => {
          setRange(null);
          setSelected([]);
        }}
      >
        Reset
      </Button>
      <Table data={rows} rowKey="id" autoHeight>
        <Table.Column flexGrow={1}>
          <Table.HeaderCell>Order</Table.HeaderCell>
          <Table.Cell dataKey="id" />
        </Table.Column>
        <Table.Column flexGrow={1}>
          <Table.HeaderCell>Status</Table.HeaderCell>
          <Table.Cell dataKey="status" />
        </Table.Column>
      </Table>
    </section>
  );
}
