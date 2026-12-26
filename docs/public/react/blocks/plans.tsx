import { useState } from 'react';
import { Box, Button, Card, Heading, Modal, Stack, Stat, Tag, Toggle } from 'rsuite';
import { LuCheck } from 'react-icons/lu';
import { type BlockProps, language, money, tones, BlockHeader, Block } from './kit';

export default function Plans({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [annual, set] = useState(true);
  const [current, save] = useState('Starter');
  const [choice, pick] = useState('');
  const plans = ['Starter', 'Studio', 'Business'];
  const prices = [0, 25, 65].map(p => p * (annual ? 0.8 : 1));
  const key = (i: number) =>
    plans[i] + (i ? (annual ? t(' · Annual', ' · 年付') : t(' · Monthly', ' · 月付')) : '');
  return (
    <Block
      css={`
        .rb-plan:nth-child(2) {
          border: 2px solid var(--accent-line);
          background: linear-gradient(
            165deg,
            color-mix(in srgb, var(--accent-line) 14%, var(--paper)),
            var(--paper) 75%
          );
        }
      `}
    >
      <BlockHeader
        title={t('Choose your plan', '选择订阅方案')}
        sub={t('Current plan: ', '当前方案 ') + current}
      >
        <Stack as="label" wrap spacing={10}>
          <Toggle aria-label={t('Annual billing', '年付')} checked={annual} onChange={set} />
          {t('Annual', '年付')}{' '}
          <Tag size="sm" rounded="full" {...tones.accent}>
            −20%
          </Tag>
        </Stack>
      </BlockHeader>
      <Box className="rb-three" style={{ alignItems: 'stretch' }}>
        {plans.map((name, i) => (
          <Card bordered gap={14} rounded="lg" p={18} minh={280} key={name} className="rb-plan">
            <Stack wrap align="center" justify="space-between" spacing={10}>
              <Heading level={3}>{name}</Heading>
              {i === 1 && (
                <Tag size="sm" rounded="full" {...tones.accent}>
                  {t('Popular', '热门')}
                </Tag>
              )}
            </Stack>
            <Stat>
              <Stat.Value>
                ${prices[i]} <Stat.ValueUnit>/ {t('mo', '月')}</Stat.ValueUnit>
              </Stat.Value>
            </Stat>
            <Stack direction="column" align="stretch" minw={0} spacing={12} grow={1}>
              {[
                [1, 6, 30][i] + t(i === 0 ? ' seat' : ' seats', ' 个席位'),
                [5, 100, 500][i] + ' GB',
                [
                  t('Community', '社区支持'),
                  t('Email support', '邮件支持'),
                  t('Priority support', '优先支持')
                ][i]
              ].map(v => (
                <Stack wrap align="center" spacing={10} key={v}>
                  <LuCheck color="var(--success-line)" />
                  {v}
                </Stack>
              ))}
            </Stack>
            <Button
              appearance={i === 1 ? 'primary' : 'default'}
              disabled={key(i) === current}
              onClick={() => pick(name)}
            >
              {key(i) === current ? t('Current', '当前方案') : t('Choose ', '选择 ') + name}
            </Button>
          </Card>
        ))}
      </Box>
      <Modal size="xs" open={!!choice} onClose={() => pick('')}>
        <Modal.Header>
          <Modal.Title>{t('Review plan', '确认方案')}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {choice && key(plans.indexOf(choice))} ·{' '}
          {choice && money(prices[plans.indexOf(choice)] * (annual ? 12 : 1))}
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={() => pick('')}>{t('Cancel', '取消')}</Button>
          <Button
            appearance="primary"
            onClick={() => {
              save(key(plans.indexOf(choice)));
              pick('');
            }}
          >
            {t('Confirm', '确认')}
          </Button>
        </Modal.Footer>
      </Modal>
    </Block>
  );
}
