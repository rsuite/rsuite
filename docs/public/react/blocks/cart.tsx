import { useState } from 'react';
import {
  Box,
  Button,
  Heading,
  Input,
  List,
  NumberInput,
  Radio,
  RadioGroup,
  Stack,
  Tag,
  Text
} from 'rsuite';
import { LuCheck, LuArrowRight } from 'react-icons/lu';
import { type BlockProps, language, money, tones, BlockHeader, Block } from './kit';

export default function Cart({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [qty, set] = useState([1, 2, 1]);
  const [code, type] = useState('');
  const [express, select] = useState(false);
  const [done, order] = useState(false);
  const items = [
    t('Arc headphones', 'Arc 降噪耳机'),
    t('Loop tote', 'Loop 手提袋'),
    t('Pocket camera', 'Pocket 相机')
  ];
  const price = [149, 25, 289];
  const sub = qty.reduce((v, q, i) => v + q * price[i], 0);
  const discount = code.trim().toUpperCase() === 'STUDIO10' ? sub / 10 : 0;
  const total = sub - discount + (express && sub ? 15 : 0);
  const labels = [t('Midnight', '午夜蓝'), t('Apricot', '杏橙'), t('Sage', '鼠尾草绿')];
  return (
    <Block>
      <BlockHeader title={t('Shopping bag', '购物车')}>
        <Tag size="sm" rounded="full" {...tones.accent}>
          {qty.reduce((a, b) => a + b, 0) + t(' items', ' 件商品')}
        </Tag>
      </BlockHeader>
      {done ? (
        <Stack
          direction="column"
          align="stretch"
          minw={0}
          spacing={12}
          rounded="lg"
          p={16}
          bg="var(--wash)"
          role="status"
        >
          <LuCheck size={40} color="var(--success-line)" />
          <Heading level={3}>{t('Order confirmed', '订单已确认')} · #1092</Heading>
          {money(total)}
          <Button onClick={() => order(false)}>{t('Return to bag', '返回购物车')}</Button>
        </Stack>
      ) : (
        <Box className="rb-split">
          <List>
            {items.map((item, i) => (
              <List.Item key={item}>
                <Stack spacing={12} align="center">
                  <svg
                    viewBox="0 0 90 96"
                    style={{
                      width: 'clamp(60px,10cqi,96px)',
                      borderRadius: 12,
                      background: ['#dce3ee', '#ffe5ce', '#d7e8df'][i]
                    }}
                    aria-hidden
                  >
                    <ellipse fill="#142035" opacity=".12" cx="45" cy="82" rx="29" ry="4" />
                    {i === 0 ? (
                      <g transform="rotate(-18 45 48)">
                        <path
                          d="M18 58V40a27 27 0 0154 0v18"
                          fill="none"
                          stroke="#202941"
                          strokeWidth="7"
                        />
                        <path d="M21 32Q43 5 69 32" stroke="#59627a" strokeWidth="2" fill="none" />
                        {[10, 56].map(x => (
                          <g key={x}>
                            <rect x={x} y="41" rx="11" width="24" height="35" fill="#212a40" />
                            <rect x={x + 4} y="43" rx="8" width="16" height="29" fill="#475571" />
                            <path d={'M' + (x + 8) + ' 48v18'} stroke="#75819a" strokeWidth="2" />
                          </g>
                        ))}
                      </g>
                    ) : i === 1 ? (
                      <g transform="rotate(8 45 48)">
                        <path
                          d="M31 42V28a14 14 0 0128 0v14"
                          stroke="#ad582d"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path d="M17 32h56l4 46H13Z" fill="#ec8548" />
                        <path d="M24 33v43M66 33v43" stroke="#b75e2d" strokeWidth="2" />
                        <circle fill="#ffeace" cx="45" cy="54" r="10" />
                      </g>
                    ) : (
                      <g transform="rotate(-12 45 48)">
                        <rect x="10" y="26" rx="6" width="70" height="47" fill="#3f645e" />
                        <rect x="10" y="26" rx="5" width="70" height="14" fill="#82a79c" />
                        <circle
                          cx="48"
                          cy="52"
                          r="19"
                          stroke="#b6c9c3"
                          strokeWidth="3"
                          fill="#1b302f"
                        />
                        <circle cx="48" cy="52" r="10" fill="#345752" />
                        <circle cx="44" cy="47" r="4" fill="#90ada2" />
                        <rect x="17" y="21" width="16" height="6" rx="2" fill="#314e49" />
                      </g>
                    )}
                  </svg>
                  <Stack.Item grow={1} minw={0}>
                    <b>{item}</b>
                    <Text as="div" muted size={13}>
                      {labels[i]}
                    </Text>
                    <NumberInput
                      aria-label={item}
                      size="sm"
                      min={0}
                      value={qty[i]}
                      style={{ width: 86, marginTop: 8 }}
                      scrollable={false}
                      onChange={v =>
                        set(
                          qty.map((q, j) => (i === j ? Math.max(0, Math.floor(Number(v) || 0)) : q))
                        )
                      }
                    />
                  </Stack.Item>
                  <b>{money(qty[i] * price[i])}</b>
                </Stack>
              </List.Item>
            ))}
          </List>
          <Stack
            direction="column"
            align="stretch"
            minw={0}
            spacing={12}
            rounded="lg"
            p={16}
            bg="var(--wash)"
          >
            <Heading level={3}>{t('Order summary', '订单摘要')}</Heading>
            <Stack wrap align="center" justify="space-between" spacing={10}>
              {t('Subtotal', '小计')}
              <strong>{money(sub)}</strong>
            </Stack>
            <RadioGroup
              name="delivery"
              aria-label={t('Shipping', '配送')}
              value={express ? 1 : 0}
              onChange={v => select(v === 1)}
            >
              <Radio value={0}>{t('Standard · Free', '标准配送 · 免费')}</Radio>
              <Radio value={1}>{t('Express · $15', '极速配送 · $15')}</Radio>
            </RadioGroup>
            <Input
              value={code}
              onChange={type}
              aria-label={t('Promo code', '折扣码')}
              placeholder={t('Promo code', '折扣码')}
            />
            {code && (
              <span role="status">
                {discount ? '−' + money(discount) : t('Try STUDIO10', '试试 STUDIO10')}
              </span>
            )}
            <Stack wrap align="center" justify="space-between" spacing={10} className="rb-foot">
              {t('Total', '合计')}
              <Heading level={3}>{money(total)}</Heading>
            </Stack>
            <Button appearance="primary" disabled={!sub} onClick={() => order(true)}>
              {t('Place demo order', '提交模拟订单')} <LuArrowRight />
            </Button>
          </Stack>
        </Box>
      )}
    </Block>
  );
}
