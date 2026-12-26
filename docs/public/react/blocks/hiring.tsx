import { useState } from 'react';
import { Avatar, Box, Button, Heading, Rate, Stack, Tag, Text } from 'rsuite';
import { LuChevronRight } from 'react-icons/lu';
import { type BlockProps, language, initials, tones, category, BlockHeader, Block } from './kit';

export default function Hiring({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [list, save] = useState(
    ['Sophia Lee', 'Ben Chen', 'Aisha Khan'].map((name, i) => ({
      name,
      scores: [5 - i, 3 + i, 4],
      status: ''
    }))
  );
  const [idx, select] = useState(0);
  const c = list[idx];
  function patch(change: Partial<typeof c>) {
    save(list.map((r, i) => (i === idx ? { ...r, ...change } : r)));
  }
  return (
    <Block>
      <BlockHeader
        title={t('Interview scorecard', '面试评分卡')}
        sub={t('Product Designer · Final round', '产品设计师 · 终面')}
      />
      <Box className="rb-grid">
        <Stack direction="column" align="stretch" minw={0} spacing={12}>
          {list.map((v, i) => (
            <Button
              appearance="subtle"
              block
              className="rb-choice"
              style={{
                padding: 15,
                borderRadius: 12,
                border: 'var(--edge)',
                background: i === idx ? 'var(--tint)' : ''
              }}
              aria-pressed={idx === i}
              key={v.name}
              onClick={() => select(i)}
            >
              <Avatar aria-hidden circle size={36} {...category(i + 2)}>
                {initials(v.name)}
              </Avatar>
              <Stack.Item grow={1} minw={0}>
                <b>{v.name}</b>
                <Text as="div" muted size={13}>
                  {v.status || t('Awaiting decision', '待评估')}
                </Text>
              </Stack.Item>
              <LuChevronRight />
            </Button>
          ))}
        </Stack>
        <Stack
          direction="column"
          align="stretch"
          minw={0}
          spacing={12}
          rounded="lg"
          p={16}
          bd="var(--edge)"
        >
          <Stack wrap align="center" justify="space-between" spacing={10}>
            <Heading level={3}>{c.name}</Heading>
            <Tag size="sm" rounded="full" {...tones.accent}>
              {(c.scores.reduce((s, v) => s + v, 0) / 3).toFixed(1)} / 5
            </Tag>
          </Stack>
          {[t('Craft', '专业能力'), t('Strategy', '策略'), t('Teamwork', '协作')].map((name, i) => (
            <Stack wrap align="center" justify="space-between" spacing={10} key={i}>
              <span>{name}</span>
              <Rate
                aria-label={name}
                size="sm"
                color="var(--accent-line)"
                value={c.scores[i]}
                onChange={v =>
                  patch({ scores: c.scores.map((s, j) => (j === i ? v : s)), status: '' })
                }
              />
            </Stack>
          ))}
          <Stack wrap align="center" spacing={10} className="rb-foot">
            {[t('Hold', '待定'), t('Advance', '通过')].map((s, i) => (
              <Button
                disabled={c.status === s}
                key={s}
                appearance={i ? 'primary' : 'default'}
                onClick={() => patch({ status: s })}
              >
                {s}
              </Button>
            ))}
          </Stack>
        </Stack>
      </Box>
    </Block>
  );
}
