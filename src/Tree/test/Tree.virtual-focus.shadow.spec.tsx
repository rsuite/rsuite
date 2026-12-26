import React from 'react';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import Tree from '..';
import CheckTree from '../../CheckTree';
import '../styles/index.scss';
import '../../CheckTree/styles/index.scss';

const data = Array.from({ length: 1000 }, (_, value) => ({ label: `Node ${value}`, value }));
const treeProps = { data, virtualized: true, height: 180, listProps: { itemSize: 36 } };
const hosts: HTMLElement[] = [];

afterEach(() => {
  cleanup();
  hosts.splice(0).forEach(host => host.remove());
});

function createShadowTree(mode: ShadowRootMode = 'open', nested = false) {
  const wrapper = document.body.appendChild(document.createElement('div'));
  hosts.push(wrapper);
  const outerShadow = nested ? wrapper.attachShadow({ mode: 'open' }) : null;
  const host = (outerShadow ?? wrapper).appendChild(document.createElement('div'));
  const root = host.attachShadow({ mode });
  document.head.querySelectorAll('style').forEach(style => root.appendChild(style.cloneNode(true)));
  const container = root.appendChild(document.createElement('div'));
  return {
    wrapper,
    outerRoot: outerShadow ?? document,
    host,
    root,
    container,
    rows: within(container)
  };
}

function getList(container: HTMLElement) {
  return container.querySelector<HTMLElement>('.rs-tree-virt-list,.rs-check-tree-virt-list')!;
}

function scrollTo(list: HTMLElement, scrollTop: number) {
  fireEvent.scroll(list, { target: { scrollTop } });
}

describe.each([
  { name: 'Tree', Component: Tree },
  { name: 'CheckTree', Component: CheckTree }
])('$name virtual focus in a shadow root', ({ Component }) => {
  it.each(['open', 'closed'] as const)(
    'restores focus to a remounted row in a %s root without moving the viewport',
    mode => {
      const { host, root, container, rows } = createShadowTree(mode);
      render(<Component {...treeProps} />, { container });
      const row = rows.getByRole('treeitem', { name: 'Node 2' });
      act(() => row.focus());
      expect(root.activeElement).toBe(row);
      expect(document.activeElement).toBe(host);

      const list = getList(container);
      scrollTo(list, 1440);
      expect(row.isConnected).toBe(false);
      expect(root.activeElement).toBeNull();

      scrollTo(list, 120);
      const remounted = rows.getByRole('treeitem', { name: 'Node 2' });
      expect(remounted.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        list.getBoundingClientRect().top
      );
      expect(list.scrollTop).toBe(120);
      expect(root.activeElement).toBe(remounted);
    }
  );

  it('scrolls to and focuses the last row on End', async () => {
    const { root, container, rows } = createShadowTree();
    render(<Component {...treeProps} />, { container });
    const row = rows.getByRole('treeitem', { name: 'Node 2' });
    act(() => row.focus());
    expect(root.activeElement).toBe(row);
    expect(rows.queryByRole('treeitem', { name: 'Node 999' })).toBeNull();

    await act(async () => userEvent.keyboard('{End}'));

    await waitFor(() => {
      expect(root.activeElement?.getAttribute('aria-label')).toBe('Node 999');
    });
    const list = getList(container);
    const target = rows.getByRole('treeitem', { name: 'Node 999' });
    expect(target.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      list.getBoundingClientRect().top
    );
    expect(list.scrollTop).toBeGreaterThan(0);
  });

  it('keeps focus transferred within the shadow root during End', async () => {
    const { root, container, rows } = createShadowTree();
    const button = root.appendChild(document.createElement('button'));
    render(
      <div onKeyDown={event => event.key === 'End' && button.focus()}>
        <Component {...treeProps} />
      </div>,
      { container }
    );
    act(() => rows.getByRole('treeitem', { name: 'Node 2' }).focus());

    await act(async () => userEvent.keyboard('{End}'));

    expect(root.activeElement).toBe(button);
    expect(getList(container).scrollTop).toBe(0);
    expect(rows.queryByRole('treeitem', { name: 'Node 999' })).toBeNull();
  });

  it.each(['the same root', 'the document', 'an enclosing shadow root'] as const)(
    'cancels restoration after a control in %s receives focus',
    location => {
      const nested = location === 'an enclosing shadow root';
      const { wrapper, outerRoot, root, container, rows } = createShadowTree('open', nested);
      const controlRoot = location === 'the same root' ? root : outerRoot;
      const button = (controlRoot === document ? wrapper : controlRoot).appendChild(
        document.createElement('button')
      );
      render(<Component {...treeProps} />, { container });
      const row = rows.getByRole('treeitem', { name: 'Node 2' });
      act(() => row.focus());
      const list = getList(container);
      scrollTo(list, 1440);
      expect(row.isConnected).toBe(false);

      act(() => button.focus());
      expect(controlRoot.activeElement).toBe(button);
      act(() => button.blur());

      scrollTo(list, 120);
      expect(rows.getByRole('treeitem', { name: 'Node 2' })).toBeTruthy();
      expect(root.activeElement).toBeNull();
      expect(list.scrollTop).toBe(120);
    }
  );

  it('cancels restoration after a row is deliberately blurred', async () => {
    const { root, container, rows } = createShadowTree();
    render(<Component {...treeProps} />, { container });
    const row = rows.getByRole('treeitem', { name: 'Node 2' });
    act(() => row.focus());
    expect(root.activeElement).toBe(row);
    await act(async () => row.blur());

    const list = getList(container);
    scrollTo(list, 1440);
    expect(row.isConnected).toBe(false);
    scrollTo(list, 120);
    expect(rows.getByRole('treeitem', { name: 'Node 2' })).toBeTruthy();
    expect(root.activeElement).toBeNull();
  });
});
