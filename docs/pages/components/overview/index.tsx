import React, { useState } from 'react';
import usePages, { matchesPage } from '@/hooks/usePages';
import DefaultPage from '@/components/layout/Page';
import { LuLayoutGrid, LuSearch, LuX } from 'react-icons/lu';
import { CategorizedList } from '@/components/overview/CategorizedList';
import { SortedList } from '@/components/overview/SortedList';
import { useApp } from '@/hooks/useApp';
import { IconButton, Input, InputGroup, Text } from 'rsuite';
import { FaSortAlphaUp } from 'react-icons/fa';
import styles from './index.module.scss';

export default function Page() {
  const { language, locales } = useApp();
  const [type, setType] = useState<'category' | 'sorted'>('category');
  const [search, setSearch] = useState('');
  const input = React.useRef<HTMLInputElement>(null);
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

  return (
    <DefaultPage hidePageNav>
      <div id="ad-view" />
      <div className={styles.toolbar}>
        <InputGroup inside className={styles.filter}>
          <InputGroup.Addon>
            <LuSearch />
          </InputGroup.Addon>
          <Input
            ref={input}
            aria-label={locales.common.searchComponents}
            placeholder={locales.common.searchComponents}
            value={search}
            onChange={setSearch}
            autoComplete="off"
            onKeyDown={event => {
              if (event.key === 'Escape') setSearch('');
            }}
          />
          {search && (
            <InputGroup.Button
              aria-label={locales.docs.clearFilter}
              onClick={() => {
                setSearch('');
                input.current.focus();
              }}
            >
              <LuX />
            </InputGroup.Button>
          )}
        </InputGroup>
        <div className={styles.modes}>
          <IconButton
            icon={<LuLayoutGrid />}
            aria-label={locales.docs.byCategory}
            title={locales.docs.byCategory}
            aria-pressed={type === 'category'}
            onClick={() => setType('category')}
          />
          <IconButton
            icon={<FaSortAlphaUp />}
            aria-label={locales.docs.alphabetical}
            title={locales.docs.alphabetical}
            aria-pressed={type === 'sorted'}
            onClick={() => setType('sorted')}
          />
        </div>
      </div>
      <div>
        {!components.length ? (
          <p role="status" className={styles.empty}>
            {locales.docs.noComponents}
          </p>
        ) : type === 'category' ? (
          <CategorizedList components={components} language={language} />
        ) : (
          <SortedList components={components} />
        )}
      </div>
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
