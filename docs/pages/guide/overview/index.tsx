import { LuArrowRight, LuArrowUpRight, LuCheck, LuChevronRight, LuCopy } from 'react-icons/lu';
import Link from '@/components/Link';
import Page from '@/components/layout/Page';
import { useApp } from '@/hooks/useApp';
import useClipboard from '@/hooks/useClipboard';
import usePages from '@/hooks/usePages';
import GuideBook from '@/components/guide/GuideBook';
import { topics } from '@/components/guide/topics';
import styles from './index.module.scss';

const install = 'npm install rsuite';

function GuideOverview() {
  const {
    language,
    locales: { common, home }
  } = useApp();
  const { copied, copyToClipboard } = useClipboard();
  const guide = usePages().find(section => section.id === 'guide');
  const groups = guide?.children?.filter(item => item.group) ?? [];
  const locale = language === 'zh' ? 'zh' : 'en';

  return (
    <>
      <div className={styles.actions}>
        <Link className={styles.start} href="/guide/usage">
          {common.usage} <LuArrowRight aria-hidden />
        </Link>
        <button
          type="button"
          dir="ltr"
          aria-label={home.copyInstall}
          onClick={() => copyToClipboard(install)}
        >
          <span aria-hidden>$</span>
          {install}
          {copied ? <LuCheck aria-hidden /> : <LuCopy aria-hidden />}
          <span role="status">{copied && home.themeCopied}</span>
        </button>
      </div>
      <div className={styles.art}>
        <GuideBook />
      </div>
      <div className={styles.directory}>
        {groups.map(group => (
          <section key={group.id} data-group={group.id} aria-labelledby={group.id}>
            <h2 id={group.id}>
              {group.name}
              <span aria-hidden>{String(group.children.length).padStart(2, '0')}</span>
            </h2>
            <div className={styles.links}>
              {group.children.map(({ id, name, url, target }) => {
                const topic = topics[id as keyof typeof topics];
                const Icon = topic?.Icon;
                const content = (
                  <>
                    {Icon && (
                      <span className={styles.icon} aria-hidden>
                        <Icon />
                      </span>
                    )}
                    <span className={styles.copy}>
                      <strong>{name}</strong>
                      {topic?.[locale]}
                    </span>
                    {url ? <LuArrowUpRight aria-hidden /> : <LuChevronRight aria-hidden />}
                  </>
                );

                return url ? (
                  <a key={id} href={url} target={target} rel="noreferrer">
                    {content}
                  </a>
                ) : (
                  <Link key={id} href={`/guide/${id}`}>
                    {content}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <div id="ad-view" />
    </>
  );
}

const components = { 'guide-overview': GuideOverview };

export default function GuidePage() {
  return <Page hidePageNav inDocsComponents={components} />;
}
