import React from 'react';
import { LuArrowUpRight, LuListFilter, LuX } from 'react-icons/lu';
import { MdOutlineIntegrationInstructions } from 'react-icons/md';
import { useRouter } from 'next/router';
import NavGroup from './NavGroup';
import Link from '@/components/Link';
import { matchesPage, type MenuItem } from '@/hooks/usePages';
import { useApp } from '@/hooks/useApp';
import { isNewComponent, isUpdatedComponent } from '@/utils/version';
import styles from './SideNavbar.module.scss';

interface SideNavbarProps {
  section: MenuItem;
  onClose?: () => void;
}

export default function SideNavbar({ section, onClose }: SideNavbarProps) {
  const { pathname } = useRouter();
  const {
    language,
    locales: { docs, common }
  } = useApp();
  const [filter, setFilter] = React.useState('');
  const input = React.useRef<HTMLInputElement>(null);
  const nav = React.useRef<HTMLElement>(null);
  const filtering = !!filter.trim();
  const storageKey = 'SIDEBAR-TOP-' + section.id;

  React.useEffect(() => {
    const list = nav.current;
    if (!list || onClose) return;
    list.scrollTop = Number(sessionStorage.getItem(storageKey)) || 0;
    const active = list.querySelector('[aria-current]');
    if (active) {
      const rect = active.getBoundingClientRect();
      const bounds = list.getBoundingClientRect();
      if (rect.top < bounds.top || rect.bottom > bounds.bottom) {
        list.scrollTop += rect.top - bounds.top - list.clientHeight / 3;
      }
    }
    return () => sessionStorage.setItem(storageKey, String(list.scrollTop));
  }, [pathname, storageKey, onClose]);

  function renderItem(item: MenuItem) {
    const href = item.url || `/${section.id}/${item.id}`;
    const tag =
      item.tag ||
      (isNewComponent(item.minVersion)
        ? 'New'
        : isUpdatedComponent(item.updateVersion)
          ? 'Updated'
          : null);

    return (
      <Link
        key={item.id}
        href={href}
        className={styles.item}
        target={item.target}
        aria-current={pathname === href ? 'page' : undefined}
        onClick={onClose}
      >
        <span className={styles.label}>
          {item.name}
          {language === 'zh' && item.title && <small>{item.title}</small>}
        </span>
        {tag && <em>{tag}</em>}
        {item.icon === 'MdOutlineIntegrationInstructions' && <MdOutlineIntegrationInstructions />}
        {item.target === '_blank' && <LuArrowUpRight />}
      </Link>
    );
  }

  const items = section.children.map(group => {
    const match = matchesPage(group, filter);
    if (!group.group) return match ? renderItem(group) : null;
    const children = group.children.filter(item => match || matchesPage(item, filter));
    if (!children.length) return null;
    return (
      <NavGroup
        key={group.id}
        filtering={filtering}
        title={language === 'zh' && group.title ? group.title : group.name}
      >
        {children.map(renderItem)}
      </NavGroup>
    );
  });

  return (
    <div className={styles.sidebar}>
      <div className={styles.heading}>
        <span>Section</span>
        <strong>{section.name}</strong>
      </div>
      <div className={styles.controls}>
        <div className={styles.filter}>
          <LuListFilter />
          <input
            ref={input}
            placeholder={docs.filterPages}
            aria-label={docs.filterPages}
            value={filter}
            onChange={event => setFilter(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Escape' && filter) {
                event.preventDefault();
                setFilter('');
              }
            }}
          />
          {filter && (
            <button
              type="button"
              aria-label={docs.clearFilter}
              onClick={() => {
                setFilter('');
                input.current.focus();
              }}
            >
              <LuX />
            </button>
          )}
        </div>
        {onClose && (
          <button type="button" aria-label={common.closeMenu} onClick={onClose}>
            <LuX />
          </button>
        )}
      </div>
      <nav ref={nav} className={styles.list} aria-label={section.name}>
        {items.some(Boolean) ? items : <p role="status">{docs.noPages}</p>}
      </nav>
    </div>
  );
}
