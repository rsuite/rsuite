import { memo } from 'react';
import * as Icons from '@rsuite/icons';
import { LuBookmark } from 'react-icons/lu';
import styles from './IconList.module.scss';

interface IconItemProps {
  name: string;
  onSelect: (name: string) => void;
  active: boolean;
  saved: boolean;
}

function IconItem({ name, onSelect, active, saved }: IconItemProps) {
  const Icon = Icons[name];
  return (
    <button
      type="button"
      title={name}
      aria-label={name}
      aria-pressed={active}
      tabIndex={active ? 0 : -1}
      onClick={() => onSelect(name)}
    >
      <Icon className={styles.glyph} />
      <span>{name}</span>
      {saved && <LuBookmark className={styles.marker} fill="currentColor" aria-hidden />}
    </button>
  );
}

export default memo(IconItem);
