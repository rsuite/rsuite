import { useState } from 'react';
import { CheckTreePicker, Radio, RadioGroup, SelectPicker } from 'rsuite';
import Page from '@/components/layout/Page';
import { useApp } from '@/hooks/useApp';
import styles from './index.module.scss';

const teams = [
  { en: 'Engineering', zh: '研发组', total: 96, pending: 12 },
  { en: 'Design', zh: '设计组', total: 24, pending: 9 },
  { en: 'Operations', zh: '运营组', total: 50, pending: 5 }
];

function CompareTeams() {
  const zh = useApp().language === 'zh';
  const [ratio, setRatio] = useState(false);
  const count = zh ? '人数' : 'Count';
  const share = zh ? '占比' : 'Share';
  const label = zh ? '待复核的成员' : 'Members awaiting review';
  const values = teams.map(t => (ratio ? (100 * t.pending) / t.total : t.pending));
  const max = ratio ? 100 : Math.max(...values);
  return (
    <section className={styles.example} aria-label={label}>
      <div className={styles.toolbar}>
        <strong>{label}</strong>
        <RadioGroup
          inline
          name="review-metric"
          aria-label={zh ? '比较方式' : 'Compare by'}
          value={ratio ? 'share' : 'count'}
          onChange={v => setRatio(v === 'share')}
        >
          <Radio value="count">{count}</Radio>
          <Radio value="share">{share}</Radio>
        </RadioGroup>
      </div>
      <table className={styles.comparison} aria-label={label}>
        <thead>
          <tr>
            <th scope="col">{zh ? '团队' : 'Team'}</th>
            <th scope="col">{zh ? '待复核 / 总人数' : 'Pending / total'}</th>
            <th scope="col">{ratio ? share : count}</th>
          </tr>
        </thead>
        <tbody>
          {teams.map((team, i) => (
            <tr key={team.en}>
              <th scope="row">{zh ? team.zh : team.en}</th>
              <td>
                <bdi>
                  {team.pending} / {team.total}
                </bdi>
              </td>
              <td>
                <div className={styles.metric}>
                  <span aria-hidden className={styles.track}>
                    <span style={{ width: (100 * values[i]) / max + '%' }} />
                  </span>
                  <bdi>
                    {values[i]}
                    {ratio && '%'}
                  </bdi>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div role="status" className={styles.note}>
        {ratio
          ? zh
            ? '设计组待复核的比例最高，9 人占全组的 37.5%。'
            : 'Design has the largest share awaiting review, 9 of 24 members (37.5%).'
          : zh
            ? '研发组待复核的人数最多，共 12 人。'
            : 'Engineering has the most people awaiting review, with 12 members.'}
      </div>
    </section>
  );
}

function AccessScope() {
  const zh = useApp().language === 'zh';
  const [ids, setIds] = useState<(string | number)[]>([]);
  const label = zh ? '授予报表查看权限' : 'Grant access to reports';
  const members = [
    { label: zh ? '林然' : 'Lin Ran', value: 'lin' },
    { label: zh ? '周明' : 'Zhou Ming', value: 'zhou' },
    { label: zh ? '方文（已停用）' : 'Fang Wen (inactive)', value: 'fang' }
  ];
  const recipients = members.filter(item => ids.includes(item.value));
  return (
    <section className={styles.example} aria-label={label}>
      <div className={styles.toolbar}>
        <strong>{label}</strong>
        <CheckTreePicker
          aria-label={zh ? '选择成员' : 'Choose members'}
          placeholder={zh ? '选择成员' : 'Choose members'}
          className={styles.picker}
          data={[{ label: zh ? '设计组' : 'Design', value: 'design', children: members }]}
          cascade
          defaultExpandAll
          searchable={false}
          block
          renderValue={() => recipients.map(m => m.label).join(zh ? '、' : ', ')}
          disabledItemValues={['fang']}
          onCascadeChange={setIds}
        />
      </div>
      <div role="status" className={styles.note}>
        {zh ? '将获得权限的成员' : 'People who would gain access'}{' '}
        <strong>({recipients.length})</strong>
        {recipients.length > 0 && ' · ' + recipients.map(m => m.label).join(zh ? '、' : ', ')}
      </div>
    </section>
  );
}

function Reviewer() {
  const zh = useApp().language === 'zh';
  const [id, setId] = useState<number | null>(null);
  const label = zh ? '指定复核人' : 'Assign a reviewer';
  const name = zh ? '林然' : 'Lin Ran';
  const users = [
    { label: name, value: 0, email: 'lin@design.example' },
    { label: name, value: 27, email: 'lin@ops.example' }
  ];
  return (
    <section className={styles.example} aria-label={label}>
      <div className={styles.toolbar}>
        <strong>{label}</strong>
        <SelectPicker<number>
          aria-label={label}
          className={styles.picker}
          block
          data={users}
          value={id}
          onChange={setId}
          placeholder={zh ? '搜索姓名或邮箱' : 'Search by name or email'}
          searchBy={(query, text, item) =>
            [text, item.email].some(s => String(s).toLowerCase().includes(query.toLowerCase()))
          }
          renderOption={(text, item) => (
            <>
              {text} <bdi>{item.email}</bdi>
            </>
          )}
          renderValue={(_, item) => <bdi>{item.email}</bdi>}
        />
      </div>
      <div role="status" className={styles.note}>
        {zh ? '提交给应用的值' : 'Value sent to the app'}{' '}
        <strong dir="ltr">reviewerId = {String(id)}</strong>
      </div>
    </section>
  );
}

const examples = {
  'compare-teams': CompareTeams,
  'access-scope': AccessScope,
  'assign-reviewer': Reviewer
};

export default function DesignPrinciples() {
  return <Page inDocsComponents={examples} />;
}
