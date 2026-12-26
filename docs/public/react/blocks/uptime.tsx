import { useState } from 'react';
import { Button, Stack, Tag, Toggle } from 'rsuite';
import { LuBell, LuChevronRight } from 'react-icons/lu';
import { type BlockProps, language, tones, BlockHeader, Block } from './kit';

export default function Uptime({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [idx, set] = useState(1);
  const [alerts, notify] = useState(true);
  const services = [
    t('Web application', 'Web 应用'),
    t('Payments API', '支付接口'),
    t('File storage', '文件存储'),
    t('Background jobs', '后台任务')
  ];
  const down = [[], [12, 27, 28, 44], [14], [7, 16]] as number[][];
  return (
    <Block>
      <BlockHeader
        title={t('Service health', '服务健康度')}
        sub={t('Past 60 days · One bar per day', '过去 60 天 · 每格代表一天')}
      >
        <Stack as="label" wrap spacing={10}>
          <LuBell />
          {t('Alerts', '告警')}
          <Toggle aria-label={t('Alerts', '告警')} checked={alerts} onChange={notify} />
        </Stack>
      </BlockHeader>
      {services.map((name, i) => (
        <div key={name}>
          <Stack wrap align="center" justify="space-between" spacing={10}>
            <Button
              appearance="link"
              style={{ padding: 0 }}
              aria-pressed={idx === i}
              onClick={() => set(i)}
            >
              {name} <LuChevronRight />
            </Button>
            <strong>{(100 - down[i].length * 0.04).toFixed(2)}%</strong>
          </Stack>
          <Stack style={{ gap: 'clamp(1px, 0.38cqi, 3px)', flexWrap: 'nowrap', marginTop: 8 }}>
            {Array.from({ length: 60 }, (_, j) => (
              <span
                aria-hidden
                key={j}
                style={{
                  flex: 1,
                  height: 26,
                  borderRadius: 3,
                  background: down[i].includes(j)
                    ? 'var(--app-warning-line, var(--rs-state-warning))'
                    : 'var(--success-line)',
                  opacity: i === idx ? 1 : 0.67
                }}
              />
            ))}
          </Stack>
        </div>
      ))}
      <Stack
        wrap
        justify="space-between"
        spacing={10}
        rounded="lg"
        p={16}
        bg="var(--wash)"
        role="status"
      >
        <b>{services[idx]}</b>
        {
          [
            t('No incidents', '无事故'),
            t('High latency · Resolved in 23 min', '延迟升高 · 23 分钟后恢复'),
            t('Delayed sync · Resolved in 34 min', '同步缓慢 · 34 分钟后恢复'),
            t('Queue buildup · Resolved in 42 min', '任务堆积 · 42 分钟后恢复')
          ][idx]
        }
        <Tag size="sm" rounded="full" {...tones.success}>
          {t('Operational', '运行正常')}
        </Tag>
      </Stack>
    </Block>
  );
}
