import { useState } from 'react';
import { Avatar, Badge, Box, Button, Card, Input, Modal, Progress, Stack, Tag } from 'rsuite';
import { LuPlus, LuArrowLeft, LuArrowRight } from 'react-icons/lu';
import { type BlockProps, language, initials, tones, category, BlockHeader, Block } from './kit';

export default function ProjectBoard({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [tasks, update] = useState([
    { title: t('Design token audit', '设计变量审计'), stage: 0, tag: 'Design', name: 'Ada Kim' },
    {
      title: t('Rewrite empty states', '完善空状态文案'),
      stage: 0,
      tag: 'Content',
      name: 'Leo Lin'
    },
    { title: t('Mobile navigation', '移动端导航'), stage: 1, tag: 'Mobile', name: 'Sam Lee' },
    { title: t('Revise pricing page', '调整定价页'), stage: 1, tag: 'Design', name: 'Ada Kim' },
    {
      title: t('Faster image uploads', '优化图片上传'),
      stage: 2,
      tag: 'Platform',
      name: 'Noah Park'
    },
    { title: t('Invite team members', '邀请团队成员'), stage: 2, tag: 'Core', name: 'Mo Li' }
  ]);
  const [draft, edit] = useState<string | null>(null);
  const stages = [t('To do', '待处理'), t('In progress', '进行中'), t('Done', '已完成')];
  const tags = Array.from(new Set(tasks.map(task => task.tag)));
  const owners = Array.from(new Set(tasks.map(task => task.name)));
  const stageColors = [tones.info, tones.accent, tones.success];
  const completed = tasks.filter(x => x.stage === 2).length;
  const move = (i: number, stage: number) =>
    update(rows => rows.map((task, j) => (j === i ? { ...task, stage } : task)));
  return (
    <Block>
      <BlockHeader
        title={t('Launch sprint', '上线冲刺')}
        sub={completed + ' / ' + tasks.length + t(' tasks completed', ' 个任务已完成')}
      >
        <Button appearance="primary" onClick={() => edit('')}>
          <LuPlus />
          {t('New task', '新建任务')}
        </Button>
      </BlockHeader>
      <Progress
        aria-label={t('Sprint completion', '迭代进度')}
        percent={Math.round((completed * 100) / tasks.length)}
        showInfo={false}
        strokeWidth={5}
      />
      <Box className="rb-three" style={{ gap: 10, alignItems: 'stretch' }}>
        {stages.map((stage, k) => (
          <Stack
            direction="column"
            align="stretch"
            minw={0}
            spacing={12}
            bg="var(--wash)"
            rounded="lg"
            p={12}
            h="100%"
            key={k}
          >
            <Stack wrap align="center" justify="space-between" spacing={10}>
              <Tag size="sm" rounded="full" {...stageColors[k]}>
                {stage}
              </Tag>
              <Badge {...stageColors[k]} content={tasks.filter(x => x.stage === k).length} />
            </Stack>
            {tasks.map(
              (task, i) =>
                task.stage === k && (
                  <Card key={i} bordered p={13} gap={12} rounded="lg">
                    <Stack wrap align="center" justify="space-between" spacing={10}>
                      <small style={{ color: 'var(--muted)' }}>DS-{182 + i}</small>
                      <Tag size="sm" rounded="full" {...category(tags.indexOf(task.tag))}>
                        {task.tag}
                      </Tag>
                    </Stack>
                    <strong>{task.title}</strong>
                    <Stack wrap align="center" spacing={10}>
                      <Stack.Item
                        as="span"
                        grow={1}
                        minw={0}
                        title={task.name}
                        aria-label={task.name}
                      >
                        <Avatar
                          aria-hidden
                          circle
                          size={26}
                          {...category(owners.indexOf(task.name))}
                        >
                          {initials(task.name)}
                        </Avatar>
                      </Stack.Item>
                      {k > 0 && (
                        <Button
                          size="xs"
                          aria-label={task.title + ' → ' + stages[k - 1]}
                          onClick={() => move(i, k - 1)}
                        >
                          <LuArrowLeft />
                        </Button>
                      )}
                      {k < 2 && (
                        <Button
                          size="xs"
                          aria-label={task.title + ' → ' + stages[k + 1]}
                          onClick={() => move(i, k + 1)}
                        >
                          <LuArrowRight />
                        </Button>
                      )}
                    </Stack>
                  </Card>
                )
            )}
          </Stack>
        ))}
      </Box>
      <Modal size="xs" open={draft !== null} onClose={() => edit(null)}>
        <Modal.Header>
          <Modal.Title>{t('New task', '新建任务')}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Input
            aria-label={t('Task name', '任务名称')}
            value={draft ?? ''}
            placeholder={t('Task name', '任务名称')}
            onChange={edit}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={() => edit(null)}>{t('Cancel', '取消')}</Button>
          <Button
            appearance="primary"
            disabled={!draft?.trim()}
            onClick={() => {
              if (draft?.trim()) {
                update([...tasks, { title: draft.trim(), name: 'Ada Kim', stage: 0, tag: 'Core' }]);
                edit(null);
              }
            }}
          >
            {t('Create', '创建')}
          </Button>
        </Modal.Footer>
      </Modal>
    </Block>
  );
}
