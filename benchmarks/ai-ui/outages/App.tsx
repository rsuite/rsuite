import React, { useState } from 'react';
import { DateRangePicker, CheckPicker, Table, Button } from 'rsuite';
import type { CoverageProps } from './types';

function day(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}
export default function App({ outages, month }: CoverageProps): React.ReactElement {
  const [range, setRange] = useState<[Date, Date] | null>(null);
  const [sites, setSites] = useState<string[]>([]);
  const options = Array.from(new Set(outages.map(o => o.site)), value => ({ label: value, value }));
  const rows = outages.filter(
    row =>
      (!sites.length || sites.includes(row.site)) &&
      (!range || (day(row.start) <= day(range[1]) && (!row.end || day(row.end) >= day(range[0]))))
  );
  return (
    <>
      <DateRangePicker
        value={range}
        onChange={setRange}
        defaultCalendarValue={[month, new Date(month.getFullYear(), month.getMonth() + 1, 1)]}
      />
      <CheckPicker data={options} value={sites} onChange={setSites} />
      <Button onClick={() => setRange(null)}>Clear dates</Button>
      <Table rowKey="ref" data={rows} autoHeight>
        <Table.Column width={160}>
          <Table.HeaderCell>Reference</Table.HeaderCell>
          <Table.Cell dataKey="ref" />
        </Table.Column>
        <Table.Column width={160}>
          <Table.HeaderCell>Site</Table.HeaderCell>
          <Table.Cell dataKey="site" />
        </Table.Column>
      </Table>
    </>
  );
}
