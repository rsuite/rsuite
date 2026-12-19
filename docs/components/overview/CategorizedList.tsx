import React from 'react';
import Link from '@/components/Link';
import { LuArrowUpRight } from 'react-icons/lu';
import { ComponentThumbnail } from './ComponentThumbnail';
import { isUpdatedComponent } from '@/utils/version';
import type { MenuItem } from '@/hooks/usePages';
import styles from './CategorzedList.module.scss';

interface CategorizedListProps {
  components: MenuItem[];
  language: string;
}

export function CategorizedList({ components, language }: CategorizedListProps) {
  return (
    <>
      {components.map(group => (
        <section key={group.id} className={styles.group}>
          <h2 id={group.name}>
            {language === 'zh' && group.title ? group.title : group.name}
            <small>{String(group.children.length).padStart(2, '0')}</small>
          </h2>
          <div className={styles.grid}>
            {group.children.map(item => {
              const version = isUpdatedComponent(item.updateVersion)
                ? item.updateVersion
                : item.minVersion;
              const names = [
                ...(item.components || []).map(c => '<' + c + '>'),
                ...(item.hooks || []),
                ...(item.apis || [])
              ];
              return (
                <div className={styles.card} key={item.id}>
                  <Link href={`/components/${item.id}`}>
                    <div className={styles.drawing}>
                      <ComponentThumbnail componentId={item.id} />
                      <LuArrowUpRight />
                      {!!names.length && (
                        <div className={styles.exports}>
                          {names.map(name => (
                            <span key={name}>{name}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className={styles.caption}>
                      <strong>{item.name}</strong>
                      {language === 'zh' && <small>{item.title}</small>}
                      {item.tag && <small>{item.tag}</small>}
                    </div>
                  </Link>
                  {version && (
                    <a
                      className={styles.version}
                      href={`https://github.com/rsuite/rsuite/releases/tag/v${version}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {version === item.minVersion ? '≥' : '↑'} v{version}
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
