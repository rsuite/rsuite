import { useRef, useState } from 'react';
import usePages, { matchesPage } from '@/hooks/usePages';
import DefaultPage from '@/components/layout/Page';
import { LuChevronDown, LuLayoutGrid, LuListTree, LuSearch, LuX } from 'react-icons/lu';
import { CategorizedList } from '@/components/overview/CategorizedList';
import { SortedList, getSortedComponents } from '@/components/overview/SortedList';
import ComponentBlocks from '@/components/overview/ComponentBlocks';
import { useApp } from '@/hooks/useApp';
import { Input, InputGroup, Text } from 'rsuite';
import styles from './index.module.scss';

function jumpTo(id: string) {
  const heading = document.getElementById(id);
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView({ block: 'start' });
}

export default function Page() {
  const { language, locales } = useApp();
  const [sorted, setSorted] = useState(false);
  const [search, setSearch] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const directory = useRef<HTMLDivElement>(null);
  const components = usePages()
    .find(section => section.id === 'components')
    .children.filter(item => item.group)
    .map(item => ({
      ...item,
      children: item.children.filter(
        child => matchesPage(item, search) || matchesPage(child, search)
      )
    }))
    .filter(item => item.children.length);
  const letters = sorted ? getSortedComponents(components, search) : null;
  const count = sorted
    ? Object.values(letters).reduce((sum, items) => sum + items.length, 0)
    : components.reduce((sum, group) => sum + group.children.length, 0);

  function showResults() {
    const element = directory.current;
    if (
      element.getBoundingClientRect().top < parseFloat(getComputedStyle(element).scrollMarginTop)
    ) {
      element.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  function filter(value: string) {
    showResults();
    setSearch(value);
  }

  return (
    <DefaultPage hidePageNav>
      <div className={styles.art} aria-hidden="true">
        <ComponentBlocks />
      </div>
      <div ref={directory} className={styles.directory}>
        <div className={styles.toolbar}>
          <div className={styles.controls}>
            <InputGroup inside className={styles.filter}>
              <InputGroup.Addon>
                <LuSearch />
              </InputGroup.Addon>
              <Input
                ref={input}
                aria-label={locales.common.searchComponents}
                placeholder={locales.common.search}
                value={search}
                onChange={filter}
                autoComplete="off"
                onKeyDown={event => {
                  if (event.key === 'Escape') filter('');
                }}
              />
              {search && (
                <InputGroup.Button
                  aria-label={locales.docs.clearFilter}
                  onClick={() => {
                    filter('');
                    input.current.focus();
                  }}
                >
                  <LuX />
                </InputGroup.Button>
              )}
            </InputGroup>
            <span className={styles.count} role="status" aria-atomic="true">
              {count} <span>{count === 1 ? locales.docs.result : locales.docs.results}</span>
            </span>
            {!sorted && (
              <label className={styles.jump}>
                <LuListTree />
                <span>{locales.docs.jumpToCategory}</span>
                <LuChevronDown />
                <select
                  aria-label={locales.docs.jumpToCategory}
                  value=""
                  disabled={!components.length}
                  onChange={event => jumpTo(event.target.value)}
                >
                  <option disabled value="">
                    {locales.docs.jumpToCategory}
                  </option>
                  {components.map(group => (
                    <option value={group.name} key={group.id}>
                      {language === 'zh' && group.title ? group.title : group.name} (
                      {group.children.length})
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div className={styles.modes}>
              <button
                type="button"
                aria-label={locales.docs.byCategory}
                title={locales.docs.byCategory}
                aria-pressed={!sorted}
                onClick={() => {
                  showResults();
                  setSorted(false);
                }}
              >
                <LuLayoutGrid />
              </button>
              <button
                type="button"
                aria-label={locales.docs.alphabetical}
                title={locales.docs.alphabetical}
                aria-pressed={sorted}
                onClick={() => {
                  showResults();
                  setSorted(true);
                }}
              >
                A–Z
              </button>
            </div>
          </div>
          {sorted && (
            <nav className={styles.letters} aria-label={locales.docs.alphabetical}>
              {Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ', letter => (
                <button
                  type="button"
                  key={letter}
                  disabled={!letters[letter]}
                  onClick={() => jumpTo(`letter-${letter}`)}
                >
                  {letter}
                </button>
              ))}
            </nav>
          )}
        </div>
        {!count ? (
          <p className={styles.empty}>{locales.docs.noComponents}</p>
        ) : sorted ? (
          <SortedList groups={letters} />
        ) : (
          <CategorizedList components={components} language={language} />
        )}
      </div>
      <div id="ad-view" />
      <hr />
      <Text>
        {locales.components.noComponent}
        <a
          href="https://github.com/rsuite/rsuite/issues/new?assignees=&labels=feature+request&projects=&template=2.feature_request.md&title="
          target="_blank"
          rel="noreferrer"
        >
          {locales.components.requestNewComponent}
        </a>
      </Text>
    </DefaultPage>
  );
}
