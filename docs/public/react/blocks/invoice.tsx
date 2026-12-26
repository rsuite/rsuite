import { useState } from 'react';
import { Button, NumberInput, Stack, Table, Text, Toggle, useMediaQuery } from 'rsuite';
import { LuDownload } from 'react-icons/lu';
import { type BlockProps, language, money, BlockHeader, Block } from './kit';

export default function Invoice({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [compact] = useMediaQuery('(max-width: 610px)');
  const [tax, set] = useState(true);
  const [qty, edit] = useState([8, 16, 4]);
  const rates = [125, 95, 60];
  const names = [
    t('Design direction', '设计指导'),
    t('Product design', '产品设计'),
    t('Technical review', '技术评审')
  ];
  const subtotal = qty.reduce((s, v, i) => s + v * rates[i], 0);
  const fees = tax ? subtotal * 0.08 : 0;
  function download() {
    const report = [
      [t('Service', '项目'), t('Hours', '工时'), t('Rate', '时薪'), t('Total', '金额')],
      ...names.map((n, i) => [n, qty[i], rates[i], qty[i] * rates[i]]),
      [t('Tax', '税额'), '', '', fees.toFixed(2)],
      [t('Total', '合计'), '', '', (fees + subtotal).toFixed(2)]
    ];
    const url = URL.createObjectURL(
      new Blob(['\ufeff' + report.map(row => row.join(',')).join('\n')], {
        type: 'text/csv;charset=utf-8'
      })
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'INV-0184.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <Block>
      <BlockHeader
        title="INV-0184"
        sub={t(
          'Studio Field → Nova Labs · Due Sep 30',
          'Studio Field → Nova Labs · 9 月 30 日到期'
        )}
      >
        <Button onClick={download}>
          <LuDownload />
          CSV
        </Button>
      </BlockHeader>
      <Table
        autoHeight
        rowKey="id"
        rowHeight={58}
        data={names.map((name, id) => ({ id, name, rate: rates[id], amount: qty[id] * rates[id] }))}
      >
        <Table.Column flexGrow={1} minWidth={compact ? 155 : 158} verticalAlign="middle">
          <Table.HeaderCell>{t('Service', '项目')}</Table.HeaderCell>
          <Table.Cell>
            {({ name, rate, amount }: { name: string; rate: number; amount: number }) =>
              compact ? (
                <div>
                  {name}
                  <Text as="div" muted size={12}>
                    {money(rate)} {t('/ hr', '/ 小时')} · {money(amount)}
                  </Text>
                </div>
              ) : (
                name
              )
            }
          </Table.Cell>
        </Table.Column>
        <Table.Column width={compact ? 88 : 124} verticalAlign="middle">
          <Table.HeaderCell>{t('Hours', '工时')}</Table.HeaderCell>
          <Table.Cell>
            {({ id, name }: { id: number; name: string }) => (
              <NumberInput
                min={1}
                size="sm"
                aria-label={name}
                value={qty[id]}
                scrollable={false}
                onChange={v =>
                  edit(qty.map((n, i) => (i === id ? Math.max(1, Math.floor(Number(v) || 1)) : n)))
                }
              />
            )}
          </Table.Cell>
        </Table.Column>
        {!compact && (
          <Table.Column width={110} align="right" verticalAlign="middle">
            <Table.HeaderCell>{t('Rate', '时薪')}</Table.HeaderCell>
            <Table.Cell>{({ rate }: { rate: number }) => money(rate)}</Table.Cell>
          </Table.Column>
        )}
        {!compact && (
          <Table.Column width={125} align="right" verticalAlign="middle">
            <Table.HeaderCell>{t('Amount', '金额')}</Table.HeaderCell>
            <Table.Cell>{({ amount }: { amount: number }) => money(amount)}</Table.Cell>
          </Table.Column>
        )}
      </Table>
      <Stack wrap align="center" justify="space-between" spacing={10} className="rb-foot">
        <Stack as="label" wrap spacing={10}>
          <Toggle aria-label={t('Include tax', '计税')} checked={tax} onChange={set} />
          {t('Sales tax', '税费')} 8%
        </Stack>
        <Text as="div" muted size={13}>
          {t('Subtotal', '小计')} {money(subtotal)} + {money(fees)}
        </Text>
      </Stack>
      <Stack
        wrap
        justify="space-between"
        spacing={10}
        rounded="lg"
        p={16}
        bg="var(--wash)"
        role="status"
      >
        <strong>{t('Amount due', '应付合计')}</strong>
        <b className="rb-number">{money(subtotal + fees)}</b>
      </Stack>
    </Block>
  );
}
