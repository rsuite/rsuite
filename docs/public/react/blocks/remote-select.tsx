import { useState, useEffect, useRef } from 'react';
import {
  Avatar,
  Box,
  Button,
  EmptyState,
  Heading,
  Input,
  Loader,
  Message,
  SelectPicker,
  Stack,
  Tag,
  Text,
  useAsyncSearch
} from 'rsuite';
import { LuCheck, LuPlus, LuUser, LuCalendar } from 'react-icons/lu';
import { type BlockProps, language, initials, tones, BlockHeader, Block } from './kit';

export default function RemoteSelect({ zh }: BlockProps = {}) {
  const t = language(zh);
  const team = ['Ana Chen', 'Daniel Wu', 'Leo Park', 'Hana Ito', 'Ravi Patel'].map((name, id) => ({
    name,
    id,
    role: [t('Design', '设计'), t('Frontend', '前端'), t('Product', '产品')][id % 3]
  }));
  const [role, filter] = useState<string | null>(null);
  const [text, type] = useState('');
  const [query, set] = useState('');
  const [owner, assign] = useState<number | null>(null);
  const failed = useRef(false);
  useEffect(() => {
    const timer = setTimeout(() => set(text.trim()), 250);
    return () => clearTimeout(timer);
  }, [text]);
  const result = useAsyncSearch({
    query,
    enabled: query === text.trim(),
    dependencies: [role],
    search: async ({ query, signal }) => {
      await new Promise(resolve => setTimeout(resolve, query ? 380 : 0));
      signal.throwIfAborted();
      if (query.toLowerCase() === 'retry' && !failed.current) {
        failed.current = true;
        throw Error('Retry');
      }
      failed.current = false;
      return team
        .filter(m => !role || role === m.role)
        .filter(
          m => query.toLowerCase() === 'retry' || m.name.toLowerCase().includes(query.toLowerCase())
        );
    }
  });
  return (
    <Block>
      <BlockHeader
        title={t('Assign a teammate', '指派负责人')}
        sub={t('Project Atlas · Task 184', 'Atlas 项目 · 任务 184')}
      >
        <SelectPicker
          aria-label={t('Role', '职能')}
          placeholder={t('All roles', '全部职能')}
          searchable={false}
          value={role}
          onChange={filter}
          data={team.slice(0, 3).map(({ role }) => ({ label: role, value: role }))}
        />
      </BlockHeader>
      <Box className="rb-grid">
        <Stack direction="column" align="stretch" minw={0} spacing={12}>
          <Input
            value={text}
            aria-label={t('Find by name', '按姓名查找')}
            placeholder={t('Search people…', '搜索成员…')}
            onChange={v => {
              type(v);
              failed.current = false;
            }}
          />
          {result.loading || query !== text.trim() ? (
            <Loader role="status" content={t('Searching…', '搜索中…')} />
          ) : result.error ? (
            <Message type="error" showIcon>
              {t('Search failed', '搜索失败')}{' '}
              <Button onClick={result.reload}>{t('Retry', '重试')}</Button>
            </Message>
          ) : result.items.length ? (
            result.items.map(m => (
              <Button
                appearance="subtle"
                block
                key={m.id}
                className="rb-choice"
                style={{
                  padding: 7,
                  borderRadius: 10,
                  background: owner === m.id ? 'var(--wash)' : ''
                }}
                aria-pressed={owner === m.id}
                onClick={() => assign(m.id)}
              >
                <Avatar aria-hidden circle size={36} color={tones[m.id % tones.length]}>
                  {initials(m.name)}
                </Avatar>
                <Stack.Item as="b" grow={1} minw={0}>
                  {m.name}
                </Stack.Item>
                <Text as="span" muted size={13}>
                  {m.role}
                </Text>
                {owner === m.id ? <LuCheck /> : <LuPlus />}
              </Button>
            ))
          ) : (
            <EmptyState size="sm" title={t('No matches', '无匹配成员')} />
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
        >
          <Stack wrap align="center" justify="space-between" spacing={10}>
            <Tag size="sm" rounded="full" color={tones[2]}>
              {t('In progress', '进行中')}
            </Tag>
            ATL-184
          </Stack>
          <Heading level={3}>{t('Review mobile navigation', '评审移动端导航')}</Heading>
          <Text as="div" muted size={13}>
            {t('Assignee', '负责人')}
          </Text>
          {owner !== null ? (
            <Stack wrap align="center" spacing={10} role="status">
              <Avatar aria-hidden circle size={36} color={tones[owner % tones.length]}>
                {initials(team[owner].name)}
              </Avatar>
              <strong>{team[owner].name}</strong> ID {owner}
              <Button size="sm" onClick={() => assign(null)}>
                {t('Clear', '清空')}
              </Button>
            </Stack>
          ) : (
            <Stack wrap align="center" spacing={10}>
              <Avatar
                size={36}
                rounded="lg"
                style={{ background: 'var(--wash)', color: 'var(--rs-text-primary)' }}
              >
                <LuUser />
              </Avatar>
              {t('Unassigned', '尚未指派')}
            </Stack>
          )}
          <Stack wrap align="center" spacing={10} className="rb-foot">
            <LuCalendar />
            {t('Due Sep 25', '9 月 25 日到期')}
          </Stack>
        </Stack>
      </Box>
    </Block>
  );
}
