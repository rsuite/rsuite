import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FaGithub } from 'react-icons/fa';
import { LuMenu, LuSearch, LuX } from 'react-icons/lu';
import Logo from '@/components/Logo';
import Link from '@/components/Link';
import PageToolbar from '@/components/layout/PageToolbar';
import { useRouter } from 'next/router';
import { createPortal } from 'react-dom';
import { DocSearchModal, useDocSearchKeyboardEvents } from '@docsearch/react';
import { useApp } from '@/hooks/useApp';
import { withChartSearch } from './chartSearch';
import styles from './MainNav.module.scss';

export function useDocSearch() {
  const { language } = useApp();
  const router = useRouter();
  const [searchModalOpen, setSearchModalOpen] = React.useState<boolean>(false);
  const [initialQuery, setInitialQuery] = React.useState(undefined);
  const searchButtonRef = React.useRef(null);

  const onOpen = () => {
    setSearchModalOpen(true);
  };

  const onClose = () => {
    setSearchModalOpen(false);
  };

  const onInput = useCallback(
    event => {
      setSearchModalOpen(true);
      setInitialQuery(event.key);
    },
    [setSearchModalOpen, setInitialQuery]
  );

  useDocSearchKeyboardEvents({
    isOpen: searchModalOpen,
    onOpen,
    onClose,
    onInput,
    searchButtonRef
  });

  const searchParameters = useMemo(() => {
    return { facetFilters: [`lang:${language}`] };
  }, [language]);

  const transformSearchClient = useMemo(() => withChartSearch(language === 'zh'), [language]);
  const navigator = {
    navigate({ itemUrl }: { itemUrl: string }) {
      router.push(itemUrl);
    }
  };

  const searchModal =
    searchModalOpen &&
    createPortal(
      <DocSearchModal
        appId="FS7O6PO8BY"
        indexName="rsuitejs"
        apiKey="ea7cf5ab3e88bea1526aad7b15e74a09"
        initialQuery={initialQuery}
        onClose={onClose}
        initialScrollY={typeof window !== 'undefined' ? window.scrollY : undefined}
        searchParameters={searchParameters}
        transformSearchClient={transformSearchClient}
        navigator={navigator}
      />,
      document.body
    );

  return { searchModal, searchButtonRef, onOpen };
}

interface MainNavProps {
  routerId?: string;
  designHash?: string;
}

export default function MainNav({ routerId, designHash }: MainNavProps) {
  const current = routerId?.split('/')[1];
  const {
    locales: { common, home }
  } = useApp();
  const { searchModal, searchButtonRef, onOpen } = useDocSearch();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [common, routerId]);

  return (
    <header
      className={styles.header}
      data-docs={!!routerId}
      onKeyDown={event => {
        if (event.key === 'Escape') setOpen(false);
      }}
    >
      <div className={styles.bar}>
        <Link href="/" className={styles.brand} aria-label="React Suite">
          <Logo width={28} height={32} />
          React Suite
        </Link>
        <button
          className={styles.menu}
          aria-label={open ? common.closeMenu : common.openMenu}
          aria-expanded={open}
          aria-controls="site-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <LuX /> : <LuMenu />}
        </button>
        <nav id="site-navigation" className={styles.links} data-open={open}>
          <Link
            href="/guide/overview"
            aria-current={current === 'guide' ? 'location' : undefined}
          >
            {common.guide}
          </Link>
          <Link
            href="/components/overview"
            aria-current={current === 'components' ? 'location' : undefined}
          >
            {common.components}
          </Link>
          <Link
            href="/resources/overview"
            aria-current={current === 'resources' ? 'location' : undefined}
          >
            {home.resources}
          </Link>
          <PageToolbar className={styles.toolbar} designHash={designHash} routerId={routerId} />
        </nav>
        <button
          className={styles.search}
          ref={searchButtonRef}
          onClick={() => {
            setOpen(false);
            onOpen();
          }}
          aria-label={common.search}
        >
          <LuSearch />
          <span>{home.search}</span>
          <kbd>⌘ K</kbd>
        </button>
        <a
          className={styles.github}
          aria-label="GitHub"
          href="https://github.com/rsuite/rsuite"
          target="_blank"
          rel="noreferrer"
        >
          <FaGithub />
        </a>
      </div>
      {searchModal}
    </header>
  );
}
