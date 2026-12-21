import Search from '@rsuite/icons/Search';
import Calendar from '@rsuite/icons/Calendar';
import Heart from '@rsuite/icons/Heart';
import Gear from '@rsuite/icons/Gear';
import Folder from '@rsuite/icons/Folder';
import Send from '@rsuite/icons/Send';
import Star from '@rsuite/icons/Star';
import Code from '@rsuite/icons/Code';
import { useApp } from '@/hooks/useApp';
import styles from './IconKeys.module.scss';

const shortcuts = { Search, Calendar, Heart, Gear, Folder, Send, Star, Code };

export default function IconKeys({ onSelect }: { onSelect?: (name: string) => void }) {
  const { language } = useApp();
  const zh = language === 'zh';
  return (
    <div
      className={styles.stage}
      role={onSelect ? 'group' : undefined}
      aria-hidden={!onSelect}
      aria-label={onSelect && (zh ? '常用图标' : 'Featured icons')}
      dir="ltr"
    >
      <div className={styles.deck}>
        {Object.entries(shortcuts).map(([name, Icon]) => {
          const face = (
            <span>
              <Icon size="44%" />
            </span>
          );
          if (!onSelect)
            return (
              <div key={name} data-key={name}>
                {face}
              </div>
            );
          return (
            <button
              key={name}
              type="button"
              data-key={name}
              aria-label={`${zh ? '预览' : 'Preview'} ${name}`}
              title={name}
              onClick={() => onSelect(name)}
            >
              {face}
            </button>
          );
        })}
      </div>
    </div>
  );
}
