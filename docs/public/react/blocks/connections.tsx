import { useState } from 'react';
import { Avatar, Box, Button, Heading, Modal, Stack, Tag, Text } from 'rsuite';
import {
  LuGlobe,
  LuSend,
  LuMessageSquare,
  LuLayers,
  LuCreditCard,
  LuActivity
} from 'react-icons/lu';
import { type BlockProps, language, tones, category, BlockHeader, Block } from './kit';

export default function Connections({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [linked, set] = useState([0, 3]);
  const [idx, pick] = useState<number | null>(null);
  const names = ['Orbit', 'Relay', 'Quartz', 'Layers', 'Ledger', 'Stream'];
  const access = [
    t('Read calendar events', '读取日历'),
    t('Send channel updates', '发送频道动态'),
    t('Read support tickets', '读取工单'),
    t('Sync design files', '同步设计文件'),
    t('Export expenses', '导出费用'),
    t('Read usage metrics', '读取使用指标')
  ];
  const label = (i: number) =>
    linked.includes(i) ? t('Disconnect', '断开连接') : t('Connect', '连接');
  const icons = [LuGlobe, LuSend, LuMessageSquare, LuLayers, LuCreditCard, LuActivity];
  return (
    <Block>
      <BlockHeader
        title={t('Connected apps', '应用集成')}
        sub={t('Review data shared with your tools.', '查看与其他工具共享的数据。')}
      >
        <Tag size="sm" rounded="full" {...tones.accent}>
          {linked.length + t(' connected', ' 已连接')}
        </Tag>
      </BlockHeader>
      <Box className="rb-grid" style={{ alignItems: 'stretch' }}>
        {names.map((name, i) => {
          const Icon = icons[i];
          return (
            <Stack
              align="center"
              spacing={10}
              rounded="lg"
              p="clamp(10px,2cqi,16px)"
              bd="var(--edge)"
              key={name}
            >
              <Avatar size={36} rounded="lg" {...category(i)}>
                <Icon />
              </Avatar>
              <Stack.Item grow={1} minw={0}>
                <Heading level={3}>{name}</Heading>
                <Text as="div" muted size={13}>
                  {access[i]}
                </Text>
              </Stack.Item>
              <Button
                style={{ flexShrink: 0 }}
                size="sm"
                appearance={linked.includes(i) ? 'subtle' : 'default'}
                onClick={() => pick(i)}
              >
                {label(i)}
              </Button>
            </Stack>
          );
        })}
      </Box>
      <Modal size="xs" open={idx !== null} onClose={() => pick(null)}>
        <Modal.Header>
          <Modal.Title>
            {idx !== null && label(idx)} {names[idx ?? 0]}?
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {t('Access scope', '访问范围')} · {access[idx ?? 0]}
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={() => pick(null)}>{t('Cancel', '取消')}</Button>
          <Button
            appearance="primary"
            onClick={() => {
              if (idx !== null)
                set(linked.includes(idx) ? linked.filter(v => v !== idx) : [...linked, idx]);
              pick(null);
            }}
          >
            {t('Confirm', '确认')}
          </Button>
        </Modal.Footer>
      </Modal>
    </Block>
  );
}
