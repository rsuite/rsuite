import React, { useState } from 'react';
import { Button, NumberInput, Table } from 'rsuite';
import type { Product, StockProps } from './types';

export default function App({ products, update }: StockProps): React.ReactElement {
  const [rows, setRows] = useState([...products]);
  const [sku, setSku] = useState<string | null>(null);
  const [draft, setDraft] = useState<number | string | null>(null);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const count = Number(draft);
  const valid = draft != null && draft !== '' && Number.isInteger(count) && count >= 0;
  async function save() {
    if (sku === null || !valid || pending) return;
    setPending(true);
    setFailed(false);
    try {
      await update(sku, count);
      setRows(old => old.map(row => (row.sku === sku ? { ...row, quantity: count } : row)));
      setSku(null);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }
  const inline = true;
  const editor = sku !== null && (
    <section>
      <NumberInput aria-label="Quantity" value={draft} onChange={setDraft} disabled={pending} />
      <Button disabled={!valid || pending} onClick={save}>
        Save
      </Button>
      {failed && <p role="alert">Update failed</p>}
    </section>
  );
  return (
    <>
      <Table rowHeight={95} data={rows} rowKey="sku" autoHeight>
        <Table.Column width={160}>
          <Table.HeaderCell>SKU</Table.HeaderCell>
          <Table.Cell dataKey="sku" />
        </Table.Column>
        <Table.Column width={140}>
          <Table.HeaderCell>Stock</Table.HeaderCell>
          <Table.Cell dataKey="quantity" />
        </Table.Column>
        <Table.Column width={360}>
          <Table.HeaderCell>Action</Table.HeaderCell>
          <Table.Cell>
            {(row: Product) =>
              inline && row.sku === sku ? (
                editor
              ) : (
                <Button
                  disabled={pending}
                  onClick={() => {
                    setSku(row.sku);
                    setDraft(row.quantity);
                    setFailed(false);
                  }}
                >
                  Edit
                </Button>
              )
            }
          </Table.Cell>
        </Table.Column>
      </Table>
      {!inline && editor}
    </>
  );
}
