import * as Icons from '@rsuite/icons';
import { useApp } from '@/hooks/useApp';
import { shortcuts } from './catalog';
import styles from './IconKeys.module.scss';

export default function IconKeys({ onSelect }: { onSelect: (name: string) => void }) {
  const { language } = useApp();
  const zh = language === 'zh';
  return (
    <div
      className={styles.stage}
      role="group"
      aria-label={zh ? '常用图标' : 'Featured icons'}
      dir="ltr"
    >
      <div className={styles.deck}>
        {shortcuts.map(name => {
          const Icon = Icons[name];
          return (
            <button
              key={name}
              type="button"
              data-key={name}
              aria-label={`${zh ? '预览' : 'Preview'} ${name}`}
              title={name}
              onClick={() => onSelect(name)}
            >
              <span>
                <Icon size="44%" />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
