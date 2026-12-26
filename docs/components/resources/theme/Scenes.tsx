import { useState } from 'react';
import {
  Button,
  DatePicker,
  SelectPicker,
  Input,
  Message,
  Toggle,
  Modal,
  Slider,
  Checkbox,
  RadioGroup,
  Radio
} from 'rsuite';
import { LuUserPlus, LuBox, LuBell, LuMail } from 'react-icons/lu';
import Dashboard from './Dashboard';
import Members from './Members';
import s from './Scenes.module.scss';

function Forms({ zh }: { zh: boolean }) {
  const [email, setEmail] = useState('');
  const [saved, save] = useState(false);
  const [role, choose] = useState(1);
  const [date, pick] = useState<Date | null>(null);
  const [notes, write] = useState('');
  const [notify, change] = useState(true);
  const t = (en: string, cn: string) => (zh ? cn : en);
  return (
    <form
      className={s.stack + ' ' + s.panel}
      onSubmit={e => {
        e.preventDefault();
        save(true);
      }}
      onReset={() => {
        setEmail('');
        choose(1);
        pick(null);
        write('');
        change(true);
        save(false);
      }}
    >
      <div className={s.title}>
        <LuUserPlus />
        {t('Invite a teammate', '邀请团队成员')}
      </div>
      <label>
        {t('Email address', '邮箱地址')}
        <Input
          required
          type="email"
          placeholder="alex@example.com"
          value={email}
          onChange={v => {
            setEmail(v);
            save(false);
          }}
        />
      </label>
      <div className={s.grid}>
        <label>
          {t('Role', '角色')}
          <SelectPicker
            block
            aria-label={t('Role', '角色')}
            value={role}
            onChange={v => {
              choose(v);
              save(false);
            }}
            searchable={false}
            cleanable={false}
            data={(zh ? ['管理员', '编辑', '访客'] : ['Admin', 'Editor', 'Viewer']).map(
              (label, value) => ({ label, value })
            )}
          />
        </label>
        <label>
          {t('Access expires', '权限到期日')}
          <DatePicker
            aria-label={t('Access expires', '权限到期日')}
            placement="autoVerticalEnd"
            value={date}
            onChange={v => {
              pick(v);
              save(false);
            }}
          />
        </label>
      </div>
      <label>
        {t('Personal message', '邀请留言')}
        <Input
          as="textarea"
          rows={3}
          placeholder={t('Welcome to the team!', '欢迎加入我们的团队！')}
          value={notes}
          onChange={v => {
            write(v);
            save(false);
          }}
        />
      </label>
      <div className={s.bar}>
        {t('Notify me when they join', '加入后通知我')}
        <Toggle
          aria-label={t('Notifications', '通知')}
          checked={notify}
          onChange={v => {
            change(v);
            save(false);
          }}
        />
      </div>
      {saved && (
        <Message type="success" showIcon>
          {t('Invitation preview saved for this demo.', '已在预览中保存邀请。')}
        </Message>
      )}
      <div className={s.actions}>
        <Button type="submit" appearance="primary">
          <LuMail />
          {t('Save invitation', '保存邀请')}
        </Button>
        <Button type="reset">{t('Clear', '清空')}</Button>
      </div>
    </form>
  );
}

function Kit({ zh }: { zh: boolean }) {
  const [open, show] = useState(false);
  const [enabled, toggle] = useState(true);
  const [volume, adjust] = useState(60);
  return (
    <div className={s.stack}>
      <div className={s.stack + ' ' + s.panel}>
        <div className={s.title}>
          <LuBox />
          {zh ? '按钮与弹窗' : 'Buttons & dialogs'}
        </div>
        <div className={s.actions}>
          <Button appearance="primary" onClick={() => show(true)}>
            {zh ? '打开弹窗' : 'Open dialog'}
          </Button>
          <Button appearance="ghost" onClick={() => toggle(!enabled)}>
            {enabled ? (zh ? '暂停通知' : 'Mute') : zh ? '恢复通知' : 'Unmute'}
          </Button>
          <Button
            onClick={() => {
              toggle(true);
              adjust(60);
            }}
          >
            {zh ? '重置' : 'Reset'}
          </Button>
          <Button disabled>{zh ? '禁用' : 'Disabled'}</Button>
        </div>
      </div>
      <div className={s.stack + ' ' + s.panel}>
        <div className={s.bar}>
          <div className={s.title}>
            <LuBell />
            {zh ? '通知' : 'Notifications'}
          </div>
          <Toggle
            aria-label={zh ? '启用通知' : 'Enable notifications'}
            checked={enabled}
            onChange={toggle}
          />
        </div>
        <div className={s.actions}>
          <RadioGroup inline name="frequency" defaultValue="daily" disabled={!enabled}>
            <Radio value="daily">{zh ? '每天' : 'Daily'}</Radio>
            <Radio value="weekly">{zh ? '每周' : 'Weekly'}</Radio>
          </RadioGroup>
          <Checkbox disabled={!enabled} defaultChecked>
            {zh ? '邮件摘要' : 'Email digest'}
          </Checkbox>
        </div>
        <div className={s.bar}>
          {zh ? '提示音量' : 'Alert volume'}
          <b>{volume}%</b>
        </div>
        <Slider
          aria-label={zh ? '提示音量' : 'Alert volume'}
          progress
          value={volume}
          onChange={adjust}
          disabled={!enabled}
        />
      </div>
      <div className={s.grid}>
        {(['success', 'info', 'warning', 'error'] as const).map((type, i) => (
          <Message key={type} showIcon type={type}>
            {
              (zh
                ? ['更改已保存', '有更新可用', '即将到期', '连接失败']
                : ['Changes saved', 'Update available', 'Expiring soon', 'Connection failed'])[i]
            }
          </Message>
        ))}
      </div>
      <Modal size="xs" open={open} onClose={() => show(false)}>
        <Modal.Header>
          <Modal.Title>{zh ? '确认更改' : 'Confirm changes'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {zh
            ? '检查当前主题下的弹窗、阴影和焦点。'
            : 'Check the dialog, shadow and focus in this theme.'}
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={() => show(false)}>{zh ? '取消' : 'Cancel'}</Button>
          <Button appearance="primary" onClick={() => show(false)}>
            {zh ? '确定' : 'OK'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export type ThemeScene = 'dashboard' | 'forms' | 'tables' | 'kit';
export default function Scenes({ scene, zh }: { scene: ThemeScene; zh: boolean }) {
  const Scene = { dashboard: Dashboard, forms: Forms, tables: Members, kit: Kit }[scene];
  return <Scene zh={zh} />;
}
