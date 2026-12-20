import React from 'react';
import classNames from 'classnames';
import { useRouter } from 'next/router';
import { useMediaQuery } from 'rsuite';
import { LuChevronRight, LuPanelLeft } from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import usePages from '@/hooks/usePages';
import Link from '@/components/Link';
import SideNavbar from './SideNavbar';
import MainNav from './MainNav';
import PageContainer from './PageContainer';
import CopyMarkdownButton from './CopyMarkdownButton';
import { PageFooter } from './PageFooter';
import styles from './layout.module.scss';

interface FrameProps {
  submenu?: boolean;
  hidePageNav?: boolean;
  designHash?: Record<string, string>;
  className?: string;
  children: React.ReactNode;
}

export default function Frame({
  submenu = true,
  hidePageNav,
  designHash,
  className,
  children
}: FrameProps) {
  const { pathname } = useRouter();
  const [, category, page] = pathname.split('/');
  const {
    locales: { common, docs },
    language,
    theme: [theme]
  } = useApp();
  const section = usePages().find(item => item.id === category);
  const group = section.children.find(item => item.children?.some(child => child.id === page));
  const pages = section.children.flatMap(item => item.children || [item]).filter(item => !item.url);
  const index = pages.findIndex(item => item.id === page);
  const [mobile] = useMediaQuery('(max-width: 940px)');
  const [expanded, setExpanded] = React.useState(submenu);
  const dialog = React.useRef<HTMLDialogElement>(null);
  const label = mobile || !expanded ? common.openMenu : common.closeMenu;

  return (
    <div className={classNames(styles.docs, className)}>
      <MainNav routerId={pathname} designHash={designHash?.[theme]} />
      <div className={styles.layout} data-expanded={!mobile && expanded}>
        {mobile ? (
          <dialog
            ref={dialog}
            id="docs-sidebar"
            className={styles.drawer}
            aria-label={section.name}
            onClick={event => {
              if (event.target === event.currentTarget) dialog.current.close();
            }}
          >
            <SideNavbar section={section} onClose={() => dialog.current.close()} />
          </dialog>
        ) : (
          <aside className={styles.rail} id="docs-sidebar" hidden={!expanded}>
            <SideNavbar section={section} />
          </aside>
        )}
        <div className={styles.body}>
          <PageContainer
            hidePageNav={hidePageNav}
            toolbar={
              <div className={styles.context}>
                <button
                  type="button"
                  onClick={() => (mobile ? dialog.current.showModal() : setExpanded(!expanded))}
                  aria-label={label}
                  aria-expanded={mobile ? undefined : expanded}
                  aria-controls="docs-sidebar"
                  title={label}
                >
                  <LuPanelLeft />
                </button>
                <Link href={`/${category}/${pages[0].id}`}>{section.name}</Link>
                {group && (
                  <>
                    <LuChevronRight />
                    <span>{language === 'zh' && group.title ? group.title : group.name}</span>
                  </>
                )}
                <CopyMarkdownButton category={category} pageName={page} />
              </div>
            }
          >
            {children}
          </PageContainer>
          {index >= 0 && (
            <nav className={styles.pager} aria-label={section.name}>
              {[-1, 1].map(step => {
                const item = pages[index + step];
                return (
                  item && (
                    <Link
                      key={step}
                      href={`/${category}/${item.id}`}
                      rel={step < 0 ? 'prev' : 'next'}
                    >
                      <small>{step < 0 ? docs.previous : docs.next}</small>
                      <span>
                        {item.name} {language === 'zh' && item.title}
                      </span>
                    </Link>
                  )
                );
              })}
            </nav>
          )}
          <PageFooter />
        </div>
      </div>
    </div>
  );
}
