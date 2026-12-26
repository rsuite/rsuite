import { useState } from 'react';
import {
  Button,
  CheckPicker,
  DateRangePicker,
  EmptyState,
  Heading,
  Modal,
  Stack,
  Table,
  Tag,
  Text,
  useMediaQuery
} from 'rsuite';
import { LuRotateCcw } from 'react-icons/lu';
import { type BlockProps, language, money, tones, BlockHeader, Block } from './kit';

export default function OrderFilters({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [compact] = useMediaQuery('(max-width: 610px)');
  const [dates, range] = useState<[Date, Date] | null>(null);
  const [selected, filter] = useState<number[]>([]);
  const [opened, view] = useState<number | null>(null);
  const states = [t('Paid', '已付款'), t('Pending', '待付款'), t('Refunded', '已退款')];
  const [orders] = useState(() =>
    ['Maya Lin', 'Tom Brown', 'Isa Park', 'Min Zhou', 'Leo Sun', 'Anna Jones'].map((name, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(23, 45);
      return {
        id: 8246 - i,
        name,
        amount: [220, 189, 99, 320, 149, 198][i],
        state: [0, 1, 0, 2, 0, 1][i],
        d
      };
    })
  );
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const rows = orders.filter(
    r =>
      (!selected.length || selected.includes(r.state)) &&
      (!dates || (day(r.d) >= day(dates[0]) && day(r.d) <= day(dates[1])))
  );
  const current = orders.find(r => r.id === opened);
  const dateLabel = (d: Date) =>
    d.toLocaleDateString(zh ? 'zh-CN' : 'en-US', { month: 'short', day: 'numeric' });
  const paymentColors = [tones.success, tones.warning, tones.info];
  const payment = (state: number) => (
    <Tag size="sm" rounded="full" {...paymentColors[state]}>
      {states[state]}
    </Tag>
  );
  const reset = () => {
    filter([]);
    range(null);
  };
  return (
    <Block>
      <BlockHeader title={t('Orders', '订单')} sub={rows.length + t(' results', ' 个结果')}>
        <div>
          <Text as="div" muted size={13}>
            {t('Paid total', '实收')}
          </Text>
          <Heading level={3}>
            {money(rows.reduce((s, x) => s + (x.state === 0 ? x.amount : 0), 0))}
          </Heading>
        </div>
      </BlockHeader>
      <Stack wrap align="center" spacing={10}>
        <DateRangePicker
          showOneCalendar={compact}
          placement="autoVerticalStart"
          block={compact}
          style={compact ? { width: '100%' } : undefined}
          aria-label={t('Order dates', '订单日期')}
          placeholder={t('Order dates', '订单日期')}
          value={dates}
          onChange={range}
        />
        <CheckPicker
          block
          style={{ width: 154, flexGrow: compact ? 1 : 0 }}
          aria-label={t('Status', '状态')}
          searchable={false}
          placeholder={t('All statuses', '全部状态')}
          data={states.map((label, value) => ({ label, value }))}
          value={selected}
          onChange={filter}
        />
        <Button onClick={reset}>
          <LuRotateCcw />
          {t('Reset', '重置')}
        </Button>
      </Stack>
      <Table
        data={rows}
        rowKey="id"
        autoHeight
        rowHeight={compact ? 64 : 52}
        minHeight={rows.length ? 0 : 200}
        renderEmpty={() => (
          <EmptyState
            role="status"
            size="sm"
            title={t('No matching orders', '没有匹配的订单')}
            description={t('Reset filters to see all orders.', '重置筛选条件可查看所有订单。')}
          />
        )}
      >
        <Table.Column width={compact ? 80 : 92} verticalAlign="middle" fixed>
          <Table.HeaderCell>{t('Order', '订单')}</Table.HeaderCell>
          <Table.Cell>
            {(r: (typeof orders)[number]) => (
              <div>
                <Button
                  appearance="link"
                  size="xs"
                  style={{ paddingInline: 0 }}
                  onClick={() => view(r.id)}
                >
                  #{r.id}
                </Button>
                {compact && (
                  <Text as="div" muted size={12}>
                    {dateLabel(r.d)}
                  </Text>
                )}
              </div>
            )}
          </Table.Cell>
        </Table.Column>
        <Table.Column flexGrow={1} minWidth={compact ? 96 : 125} verticalAlign="middle">
          <Table.HeaderCell>{t('Customer', '客户')}</Table.HeaderCell>
          <Table.Cell>
            {(r: (typeof orders)[number]) =>
              compact ? (
                <Stack direction="column" align="flex-start" spacing={3}>
                  {r.name}
                  {payment(r.state)}
                </Stack>
              ) : (
                r.name
              )
            }
          </Table.Cell>
        </Table.Column>
        {!compact && (
          <Table.Column width={100} verticalAlign="middle">
            <Table.HeaderCell>{t('Date', '日期')}</Table.HeaderCell>
            <Table.Cell>{(r: (typeof orders)[number]) => dateLabel(r.d)}</Table.Cell>
          </Table.Column>
        )}
        {!compact && (
          <Table.Column flexGrow={1} minWidth={118} verticalAlign="middle">
            <Table.HeaderCell>{t('Payment', '付款')}</Table.HeaderCell>
            <Table.Cell>{(r: (typeof orders)[number]) => payment(r.state)}</Table.Cell>
          </Table.Column>
        )}
        <Table.Column width={compact ? 82 : 106} align="right" verticalAlign="middle">
          <Table.HeaderCell>{t('Total', '金额')}</Table.HeaderCell>
          <Table.Cell>{(r: (typeof orders)[number]) => money(r.amount)}</Table.Cell>
        </Table.Column>
      </Table>
      <Modal size="xs" open={!!current} onClose={() => view(null)}>
        <Modal.Header>
          <Modal.Title>
            #{current?.id} · {current?.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {current && (
            <>
              {current.d.toLocaleString(zh ? 'zh-CN' : 'en-US')}
              <hr />
              {states[current.state]} · {money(current.amount)}
            </>
          )}
        </Modal.Body>
      </Modal>
    </Block>
  );
}
