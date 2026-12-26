import { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  ColorPicker,
  Heading,
  Input,
  Message,
  SelectPicker,
  Stack,
  Steps,
  Text
} from 'rsuite';
import { LuArrowRight } from 'react-icons/lu';
import { type BlockProps, language, BlockHeader, Block } from './kit';

export default function Onboarding({
  zh,
  brandColor = '#3498FF'
}: BlockProps & { brandColor?: string } = {}) {
  const t = language(zh);
  const [step, go] = useState(0);
  const [name, type] = useState('Studio North');
  const [size, choose] = useState('2–10');
  const [email, invite] = useState('');
  const [customColor, setCustomColor] = useState<string>();
  const color = customColor || brandColor;
  // Choose black or white from the live picker's color, including RGB and HSL values.
  const channel = 'clamp(0, sign(0.1833 - r * 0.2126 - g * 0.7152 - b * 0.0722), 1)';
  const invalid = email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  return (
    <Block
      css={`
        .rb-setup {
          --rs-steps-state-process: var(--accent);
        }
        .rb-workspace {
          color: var(--app-on-accent, #000);
        }
        @supports (color: color(from red srgb-linear calc(sign(r)) g b)) {
          .rb .rb-workspace {
            color: color(from var(--rs-avatar-color) srgb-linear ${channel} ${channel} ${channel});
          }
        }
        .rb-setup [data-status='process'] .rs-steps-item-icon-wrapper {
          color: var(--app-on-accent, #000);
        }
        @container (max-width: 416px) {
          .rb .rb-setup {
            --rs-spacing: 2px;
            --rs-steps-title-font-size: 12px;
            --rs-steps-title-line-height: 2;
            --rs-steps-item-spacing: 29px;
          }
        }
      `}
    >
      <BlockHeader title={t('Set up your workspace', '设置工作区')} />
      <Steps className="rb-setup" current={step} small>
        {[t('Setup', '工作区'), t('Team', '成员'), t('Review', '确认')].map(s => (
          <Steps.Item key={s} title={s} />
        ))}
      </Steps>
      <Box className="rb-grid" style={{ alignItems: 'stretch' }}>
        <Stack direction="column" align="stretch" minw={0} spacing={12}>
          {step === 0 ? (
            <>
              <label>
                {t('Workspace name', '工作区名称')}
                <Input value={name} onChange={type} maxLength={36} />
              </label>
              <span>{t('Team size', '团队规模')}</span>
              <SelectPicker
                aria-label={t('Team size', '团队规模')}
                block
                data={['1', '2–10', '11–50', '51+'].map(value => ({ label: value, value }))}
                value={size}
                onChange={v => choose(v || '1')}
                searchable={false}
                cleanable={false}
              />
              <ColorPicker
                block
                label={t('Brand color', '品牌色')}
                aria-label={t('Brand color', '品牌色')}
                disableAlpha
                cleanable={false}
                value={color}
                presets={[brandColor, '#139984', '#ed8f38', '#ca5ea2', '#258bdd', '#8461cc']}
                onChange={v => setCustomColor(v || undefined)}
              />
            </>
          ) : step === 1 ? (
            <>
              <Heading level={3}>{t('Invite a teammate', '邀请同事')}</Heading>
              <label>
                {t('Email (optional)', '邮箱（可选）')}
                <Input
                  value={email}
                  onChange={invite}
                  type="email"
                  placeholder="alex@example.com"
                />
              </label>
              {invalid && (
                <Message type="error" showIcon role="alert">
                  {t('Invalid email', '邮箱格式错误')}
                </Message>
              )}
            </>
          ) : (
            <>
              <Heading level={3} role="status">
                {step === 2
                  ? t('Review your details', '确认信息')
                  : t('Workspace created', '工作区已创建')}
              </Heading>
              {email || t('No invitations', '暂无邀请')}
            </>
          )}
        </Stack>
        <Stack
          direction="column"
          align="stretch"
          minw={0}
          spacing={12}
          rounded="lg"
          p={16}
          bg="var(--wash)"
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            background:
              'linear-gradient(145deg,' +
              'color-mix(in srgb,' +
              color +
              ' 15%,var(--paper)),var(--wash))',
            textAlign: 'center'
          }}
        >
          <Avatar className="rb-workspace" color={color} size="xl" rounded="lg">
            {name.trim()[0]?.toUpperCase() || '?'}
          </Avatar>
          <Heading level={2}>{name}</Heading>
          <Text as="span" muted size={13}>
            {size} {t('members', '名成员')}
          </Text>
        </Stack>
      </Box>
      <Stack wrap align="center" justify="space-between" spacing={10} className="rb-foot">
        <Button disabled={!step} onClick={() => go(step === 3 ? 0 : step - 1)}>
          {step === 3 ? t('Start over', '重新开始') : t('Back', '上一步')}
        </Button>
        {step !== 3 && (
          <Button
            appearance="primary"
            disabled={!name.trim() || (step === 1 && invalid)}
            onClick={() => go(step + 1)}
          >
            {step === 2 ? t('Create workspace', '创建工作区') : t('Continue', '下一步')}
            <LuArrowRight />
          </Button>
        )}
      </Stack>
    </Block>
  );
}
