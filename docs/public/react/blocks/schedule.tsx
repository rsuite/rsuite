import { useState } from 'react';
import { Avatar, Box, Button, Heading, SegmentedControl, Stack, Tag, Text } from 'rsuite';
import { type BlockProps, language, initials, tones, category, BlockHeader, Block } from './kit';

export default function Schedule({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [day, select] = useState(2);
  const [slot, pick] = useState('');
  const [booked, save] = useState<string[]>([]);
  const days = zh ? ['一', '二', '三', '四', '五'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const events = [
    t('Weekly standup', '周例会'),
    t('Product sync', '产品同步'),
    t('Design critique', '设计评审'),
    t('Planning session', '排期会议'),
    t('Team retrospective', '团队复盘')
  ];
  const hours = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00'];
  const busy = (i: number) => i === day || i === day + 3;
  return (
    <Block>
      <BlockHeader
        title={t('September 2026', '2026 年 9 月')}
        sub={t('Design studio · UTC+8', '设计工作室 · UTC+8')}
      >
        <Tag size="sm" rounded="full" {...tones.accent}>
          30 {t('minutes', '分钟')}
        </Tag>
      </BlockHeader>
      <SegmentedControl
        aria-label={t('Meeting day', '会议日期')}
        block
        style={{ height: 76 }}
        value={day}
        onChange={v => {
          select(Number(v));
          pick('');
        }}
        data={days.map((d, i) => ({
          value: i,
          label: (
            <Stack as="span" direction="column" align="center" spacing={2}>
              <small>{d}</small>
              <Text as="span" weight="bold" size={21}>
                {14 + i}
              </Text>
            </Stack>
          )
        }))}
      />
      <Box className="rb-grid">
        <Stack direction="column" align="stretch" minw={0} spacing={12}>
          <Heading level={3}>{t('Agenda', '日程')}</Heading>
          {[
            day,
            day + 3,
            ...hours.map((h, i) => (booked.includes(day + h) ? i : -1)).filter(i => i !== -1)
          ]
            .sort((a, b) => a - b)
            .map(i => (
              <Stack
                wrap
                justify="space-between"
                spacing={10}
                rounded="lg"
                p={16}
                bg="var(--wash)"
                key={i}
                style={{
                  borderInlineStart:
                    '4px solid ' +
                    (busy(i) ? category(i === day ? 1 : 2).color : tones.accent.color),
                  borderRadius: 8,
                  padding: 12
                }}
              >
                <div>
                  <b>
                    {busy(i)
                      ? i === day
                        ? events[day]
                        : t('Office hours', '答疑时间')
                      : t('Your meeting', '你的会议')}
                  </b>
                  <Text as="div" muted size={13}>
                    {hours[i]} · 30 min
                  </Text>
                </div>
                {busy(i) ? (
                  <Avatar aria-hidden circle size={36} {...category(1)}>
                    {initials('Eva Ruiz')}
                  </Avatar>
                ) : (
                  <Button size="xs" onClick={() => save(booked.filter(v => v !== day + hours[i]))}>
                    {t('Cancel', '取消')}
                  </Button>
                )}
              </Stack>
            ))}
        </Stack>
        <Stack direction="column" align="stretch" minw={0} spacing={12}>
          <Heading level={3}>{t('Available times', '可选时间')}</Heading>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
            {hours.map((h, i) => (
              <Button
                key={h}
                appearance={slot === h ? 'primary' : 'default'}
                disabled={busy(i) || booked.includes(day + h)}
                onClick={() => pick(h)}
              >
                {h}
              </Button>
            ))}
          </div>
          <Button
            appearance="primary"
            disabled={!slot}
            onClick={() => {
              save([...booked, day + slot]);
              pick('');
            }}
          >
            {t('Book meeting', '预约会议')} {slot}
          </Button>
        </Stack>
      </Box>
    </Block>
  );
}
