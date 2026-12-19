import React from 'react';
import { LuChevronDown } from 'react-icons/lu';
import styles from './SideNavbar.module.scss';

interface NavGroupProps {
  title: string;
  children: React.ReactNode;
  filtering: boolean;
}

export default function NavGroup({ title, children, filtering }: NavGroupProps) {
  const [open, setOpen] = React.useState(true);
  const expanded = filtering || open;
  return (
    <div className={styles.group}>
      <button
        type="button"
        className={styles.title}
        aria-expanded={expanded}
        disabled={filtering}
        onClick={() => setOpen(!open)}
      >
        {title}
        {!filtering && <LuChevronDown />}
      </button>
      <div hidden={!expanded}>{children}</div>
    </div>
  );
}
