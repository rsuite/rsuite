import React from 'react';
import { LuList } from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import styles from './PageContainer.module.scss';

interface ContainerProps {
  hidePageNav?: boolean;
  toolbar: React.ReactNode;
  children: React.ReactNode;
}

function Outline({ article }: { article: React.RefObject<HTMLElement> }) {
  const {
    locales: { docs }
  } = useApp();
  const [headings, setHeadings] = React.useState<HTMLElement[]>([]);
  const [active, setActive] = React.useState('');
  const links = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const root = article.current;
    const selector = 'h2,h3,h4';
    function refresh() {
      const sections = Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
        el => !el.closest('.rcv-container,[hidden]')
      );
      sections.forEach((el, index) => {
        if (!el.id) el.id = el.textContent.trim() || 'section-' + index;
      });
      setHeadings(sections);
    }
    refresh();
    const observer = new MutationObserver(changes => {
      if (
        changes.some(change =>
          [...Array.from(change.addedNodes), ...Array.from(change.removedNodes)].some(
            node =>
              node instanceof Element && (node.matches(selector) || node.querySelector(selector))
          )
        )
      ) {
        refresh();
      }
    });
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [article]);

  React.useEffect(() => {
    if (!headings.length) return;
    const mobile = window.matchMedia('(max-width: 940px)');
    let frame = 0;
    function update() {
      frame = 0;
      const next = headings.findIndex(
        el => el.getBoundingClientRect().top > (mobile.matches ? 140 : 100)
      );
      setActive(headings[next < 0 ? headings.length - 1 : Math.max(0, next - 1)].id);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', schedule);
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [headings]);

  React.useEffect(() => {
    const list = links.current;
    const link = list?.querySelector<HTMLElement>('[aria-current]');
    if (!link) return;
    const top = link.offsetTop;
    if (top < list.scrollTop || top + link.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = top - list.clientHeight / 3;
    }
  }, [active]);

  if (!headings.length) return null;
  const title = (el: HTMLElement) =>
    (el.querySelector('.page-heading-text') || el).textContent.trim();
  return (
    <nav className={styles.outline} aria-label={docs.onThisPage}>
      <strong>
        <LuList />
        {docs.onThisPage}
      </strong>
      <select
        aria-label={docs.onThisPage}
        value=""
        onChange={event => {
          location.hash = event.target.value;
        }}
      >
        <option value="" disabled>
          {docs.onThisPage}
        </option>
        {headings.map((el, i) => (
          <option key={i} value={el.id}>
            {title(el)}
          </option>
        ))}
      </select>
      <div ref={links}>
        {headings.map((el, i) => (
          <a
            key={i}
            href={'#' + encodeURIComponent(el.id)}
            data-level={el.tagName}
            aria-current={el.id === active ? 'location' : undefined}
          >
            {title(el)}
          </a>
        ))}
      </div>
    </nav>
  );
}

export default function PageContainer({ children, toolbar, hidePageNav }: ContainerProps) {
  const article = React.useRef<HTMLElement>(null);
  return (
    <main className={styles.main} data-wide={!!hidePageNav}>
      {toolbar}
      {!hidePageNav && <Outline article={article} />}
      <article ref={article} className="rs-document-nav-content">
        {children}
      </article>
    </main>
  );
}
