import { useState } from 'react';
import { Button, Stack, Tag, Text } from 'rsuite';
import { type BlockProps, language, tones, BlockHeader, Block } from './kit';

export default function Retention({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [selected, set] = useState([1, 3]);
  const [a, b] = selected;
  const sizes = [740, 918, 820, 972, 846, 943];
  const rate = (i: number, j: number) =>
    j === 0 ? 100 : Math.min(96, Math.round(100 / (1 + j * 0.65) + i * 3 + 8 * Math.sin(i + j)));
  const week = t('Week ', '第 ');
  const label = (i: number) => t('May ', '5 月 ') + (1 + i * 7) + (zh ? ' 日' : '');
  const names = sizes.map((_, i) => (i === 5 ? t('Jun 5', '6 月 5 日') : label(i)));
  return (
    <Block
      css={`
        @container (max-width: 530px) {
          .rb .rb-week {
            font-size: 0;
          }
          .rb-week::after {
            content: attr(data-week);
            font-size: 12px;
          }
          .rb .rb-cohort {
            font-size: 12px;
          }
          .rb-cohort .rs-btn {
            font-size: 11px;
            padding-inline: 0;
          }
        }
      `}
    >
      <BlockHeader
        title={t('Weekly retention', '每周留存')}
        sub={t('Cohorts by signup date', '按注册日期分组')}
      >
        <Tag size="sm" rounded="full" {...tones.accent}>
          {sizes.reduce((x, y) => x + y, 0)} {t('users', '用户')}
        </Tag>
      </BlockHeader>
      <div className="rb-scroll">
        <div
          className="rb-cohort"
          style={{
            display: 'grid',
            gridTemplateColumns: 'max-content repeat(6, minmax(30px,1fr))',
            gap: 'clamp(2px,0.8cqi,5px)',
            alignItems: 'center'
          }}
        >
          <span />
          {sizes.map((_, i) => (
            <Text
              className="rb-week"
              data-week={zh ? i + '周' : 'W' + i}
              as="span"
              muted
              size={13}
              key={i}
              style={{ textAlign: 'center' }}
            >
              {week}
              {i}
              {zh ? ' 周' : ''}
            </Text>
          ))}
          {sizes.map((_, i) => (
            <div key={i} style={{ display: 'contents' }}>
              <b>{names[i]}</b>
              {sizes.map((_, j) =>
                i + j < 6 ? (
                  <Button
                    aria-label={names[i] + ' · ' + week + j + ' · ' + rate(i, j) + '%'}
                    aria-pressed={i === a && j === b}
                    key={j}
                    onClick={() => set([i, j])}
                    style={{
                      height: 41,
                      background:
                        j === 0
                          ? 'var(--accent)'
                          : `color-mix(in srgb, var(--accent-ink) ${rate(i, j) * 0.46}%, var(--paper))`,
                      color: j === 0 ? 'var(--app-on-accent, #000)' : 'var(--rs-text-heading)',
                      boxShadow: i === a && j === b ? 'inset 0 0 0 2px currentColor' : ''
                    }}
                  >
                    {rate(i, j)}%
                  </Button>
                ) : (
                  <span key={j} />
                )
              )}
            </div>
          ))}
        </div>
      </div>
      <Stack
        wrap
        justify="space-between"
        spacing={10}
        rounded="lg"
        p={16}
        bg="var(--wash)"
        role="status"
      >
        <b>
          {names[a]} · {week}
          {b}
          {zh ? ' 周' : ''}
        </b>
        <span>
          {Math.round((sizes[a] * rate(a, b)) / 100)} / {sizes[a]} {t('returned', '人回访')} ·{' '}
          <strong>{rate(a, b)}%</strong>
        </span>
      </Stack>
    </Block>
  );
}
