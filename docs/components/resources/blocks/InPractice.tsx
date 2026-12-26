import { LuArrowUpRight } from 'react-icons/lu';
import Link from '@/components/Link';
import { useApp } from '@/hooks/useApp';
import { componentPath, relatedBlocks } from './related';
import styles from './InPractice.module.scss';

export default function InPractice({ page }: { page: string }) {
  const { language } = useApp();
  const zh = language === 'zh';
  const matches = relatedBlocks(page);
  if (!matches.length) return null;
  const component = matches[0].components.find(name => componentPath(name) === page);
  const title = zh ? '实际应用' : 'In practice';
  return (
    <section aria-label={title} className={styles.practice}>
      <header>
        <strong>{title}</strong>
        <Link href={'/resources/blocks/?component=' + component}>
          {zh ? '查看相关模块' : 'Explore blocks'} ({matches.length}) <LuArrowUpRight />
        </Link>
      </header>
      <div className={styles.cards}>
        {matches.slice(0, 4).map(block => {
          const src = '/images/blocks/' + (zh ? 'zh' : 'en');
          const name = zh ? block.zhTitle : block.title;
          return (
            <Link key={block.id} href={'/resources/blocks/?block=' + block.id}>
              <span className={styles.thumb}>
                {['light', 'dark'].map(mode => (
                  <img
                    key={mode}
                    loading="lazy"
                    src={src + '-' + mode + '/' + block.id + '.webp'}
                    alt=""
                  />
                ))}
              </span>
              <span>
                <strong>{name}</strong>
                <small>
                  {matches.length === 1
                    ? zh
                      ? block.zh
                      : block.description
                    : block.components
                        .filter(c => c !== component)
                        .slice(0, 2)
                        .join(' · ')}
                </small>
              </span>
              <LuArrowUpRight />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
