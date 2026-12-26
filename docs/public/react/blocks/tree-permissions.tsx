import { useState } from 'react';
import { Avatar, Box, Button, CheckTreePicker, Heading, List, Stack, Tag, Text } from 'rsuite';
import { LuShieldCheck, LuUsers, LuCheck } from 'react-icons/lu';
import { type BlockProps, language, tones, BlockHeader, Block } from './kit';

export default function TreePermissions({ zh }: BlockProps = {}) {
  const t = language(zh);
  const teams = [
    {
      value: 'product',
      label: t('Product', '产品部'),
      children: [
        { label: t('Design', '设计'), value: 'design' },
        { label: t('Research', '研究'), value: 'research' }
      ]
    },
    {
      value: 'engineering',
      label: t('Engineering', '工程部'),
      children: [
        { value: 'web', label: t('Frontend', '前端') },
        { value: 'data', label: t('Data', '数据') },
        { value: 'infra', label: t('Infrastructure · locked', '基础架构 · 已锁定') }
      ]
    }
  ];
  const [values, select] = useState<(string | number)[]>(['design', 'web']);
  const [leaves, set] = useState<(string | number)[]>(values);
  const [saved, save] = useState<string[] | null>(null);
  const granted = teams
    .flatMap(d => d.children)
    .filter(x => x.value !== 'infra' && leaves.includes(x.value));
  return (
    <Block>
      <BlockHeader
        title={t('Report access', '报表访问')}
        sub={t('Quarterly revenue · View only', '季度营收报表 · 只读')}
      >
        <Tag size="sm" rounded="full" color={tones[5]}>
          {t('Restricted', '受限')}
        </Tag>
      </BlockHeader>
      <Box className="rb-grid">
        <Stack
          direction="column"
          align="stretch"
          minw={0}
          spacing={12}
          rounded="lg"
          p={16}
          bg="var(--wash)"
        >
          <Avatar size={36} rounded="lg" style={{ background: 'var(--wash)', color: tones[0] }}>
            <LuShieldCheck />
          </Avatar>
          <Heading level={3}>{t('Choose departments', '选择部门')}</Heading>
          <Text muted>
            {t(
              'Members of the selected teams will be able to view this report. Locked teams are excluded.',
              '所选小组成员可以查看报表，已锁定的小组不参与授权。'
            )}
          </Text>
          <CheckTreePicker
            aria-label={t('Departments', '部门')}
            data={teams}
            value={values}
            cascade
            defaultExpandAll
            disabledItemValues={['infra']}
            block
            onChange={v => {
              select(v);
              save(null);
            }}
            onCascadeChange={set}
            renderValue={() => granted.map(g => g.label).join(', ')}
          />
        </Stack>
        <Box rounded="lg" p={16} bd="var(--edge)">
          <Heading level={3}>
            {t('Access preview', '授权预览')} · {granted.length}
          </Heading>
          <List>
            {granted.map((g, i) => (
              <List.Item key={g.value}>
                <Stack spacing={12} align="center">
                  <Avatar
                    size={36}
                    rounded="lg"
                    style={{ background: 'var(--wash)', color: tones[i] }}
                  >
                    <LuUsers />
                  </Avatar>
                  <Stack.Item as="b" grow={1} minw={0}>
                    {g.label}
                  </Stack.Item>
                  <LuCheck color="#16a487" />
                </Stack>
              </List.Item>
            ))}
          </List>
          {!granted.length && (
            <Text muted>{t('No teams will retain access.', '将取消全部小组的访问。')}</Text>
          )}
        </Box>
      </Box>
      <Stack wrap align="center" justify="space-between" spacing={10} className="rb-foot">
        <span role="status">
          {saved
            ? t('Saved IDs: ', '已保存 ID ') + JSON.stringify(saved)
            : t('Changes apply after saving.', '保存后生效。')}
        </span>
        <Button appearance="primary" onClick={() => save(granted.map(g => g.value))}>
          {t('Save access', '保存授权')}
        </Button>
      </Stack>
    </Block>
  );
}
