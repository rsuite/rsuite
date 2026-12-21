import { useState } from 'react';
import { Button, Checkbox, DatePicker, Input, RadioTile, RadioTileGroup, Steps } from 'rsuite';
import { LuLock, LuUsers } from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import styles from './AdminFrame.module.scss';

export default function ProjectForm() {
  const { language } = useApp();
  const zh = language === 'zh';
  const [review, setReview] = useState(false);
  const [name, setName] = useState('React Suite');
  const [date, setDate] = useState<Date | null>(null);
  const [notify, setNotify] = useState(true);
  const [shared, setShared] = useState(false);
  const access = zh ? '访问权限' : 'Project access';
  const visibility = [zh ? '仅自己' : 'Private', zh ? '团队' : 'Team'];
  const label = zh ? '项目名称' : 'Project name';
  const start = zh ? '开始日期' : 'Start date';
  const reminders = zh ? '发送每周进度邮件' : 'Send weekly updates';
  const next = zh ? '预览项目' : 'Review project';

  return (
    <div className={styles.form}>
      <Steps current={review ? 1 : 0} small>
        <Steps.Item title={zh ? '项目设置' : 'Project settings'} />
        <Steps.Item title={next} />
      </Steps>
      {review ? (
        <>
          <dl>
            <dt>{label}</dt>
            <dd>{name}</dd>
            <dt>{start}</dt>
            <dd>{date ? date.toLocaleDateString(zh ? 'zh-CN' : 'en-US') : '—'}</dd>
            <dt>{access}</dt>
            <dd>{visibility[Number(shared)]}</dd>
            <dt>{reminders}</dt>
            <dd>{notify ? (zh ? '是' : 'Yes') : zh ? '否' : 'No'}</dd>
          </dl>
          <Button appearance="ghost" onClick={() => setReview(false)}>
            {zh ? '编辑设置' : 'Edit settings'}
          </Button>
        </>
      ) : (
        <>
          <div className={styles.fields}>
            <label>
              {label}
              <Input value={name} onChange={setName} />
            </label>
            <label>
              {start}
              <DatePicker
                aria-label={start}
                value={date}
                onChange={setDate}
                block
                placement="autoVerticalStart"
                container={() => document.getElementById('palette-preview')}
              />
            </label>
          </div>
          <RadioTileGroup
            inline
            aria-label={access}
            value={shared ? 'team' : 'private'}
            onChange={v => setShared(v === 'team')}
          >
            <RadioTile label={visibility[0]} value="private" icon={<LuLock />} />
            <RadioTile label={visibility[1]} value="team" icon={<LuUsers />} />
          </RadioTileGroup>
          <div className={styles.actions}>
            <Checkbox checked={notify} onChange={(_, checked) => setNotify(checked)}>
              {reminders}
            </Checkbox>
            <Button appearance="primary" disabled={!name.trim()} onClick={() => setReview(true)}>
              {next}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
