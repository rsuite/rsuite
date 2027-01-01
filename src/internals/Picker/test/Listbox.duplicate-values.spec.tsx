import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Listbox from '../Listbox';
import ListItem from '../ListItem';
import InputPicker from '../../../InputPicker';
import { getDataGroupBy } from '@/internals/utils';

const grouped = [
  { value: 'a', label: 'A owner', role: 'Owner' },
  { value: 'a', label: 'A guest', role: 'Guest' },
  { value: 'b', label: 'B owner', role: 'Owner' },
  { value: 'b', label: 'B guest', role: 'Guest' }
];

describe.each([false, true])('Listbox duplicate option values (virtualized=%s)', virtualized => {
  it('Should fold and unfold a group whose values repeat in another group', () => {
    render(
      <Listbox
        data={getDataGroupBy(grouped, 'role')}
        groupBy="role"
        virtualized={virtualized}
        listItemAs={ListItem}
      />
    );

    expect(screen.getAllByRole('option')).toHaveLength(4);

    fireEvent.click(screen.getByText('Owner'));

    expect(screen.queryByRole('option', { name: 'A owner' })).toBeNull();
    expect(screen.getAllByRole('option').map(option => option.textContent)).toEqual([
      'A guest',
      'B guest'
    ]);

    fireEvent.click(screen.getByText('Owner'));

    expect(screen.getAllByRole('option')).toHaveLength(4);
  });

  it('Should keep the remaining rows when an item is removed from a list of repeated values', () => {
    const { rerender } = render(
      <Listbox data={grouped} virtualized={virtualized} listItemAs={ListItem} />
    );

    expect(screen.getAllByRole('option')).toHaveLength(4);

    rerender(<Listbox data={grouped.slice(1)} virtualized={virtualized} listItemAs={ListItem} />);

    expect(screen.getAllByRole('option').map(option => option.textContent)).toEqual([
      'A guest',
      'B owner',
      'B guest'
    ]);
  });
});

describe('InputPicker with grouped duplicate values', () => {
  it('Should hide a folded group instead of repeating its items', () => {
    const data = ['Eugenia', 'Bryan', 'Eugenia', 'Bryan'].map((item, index) => ({
      label: item,
      value: item,
      role: index % 2 === 0 ? 'Owner' : 'Guest'
    }));

    render(<InputPicker defaultOpen data={data} groupBy="role" />);

    expect(screen.getAllByRole('option')).toHaveLength(4);

    fireEvent.click(screen.getByText('Owner'));

    expect(screen.getAllByRole('option').map(option => option.textContent)).toEqual([
      'Bryan',
      'Bryan'
    ]);
  });
});

describe('Listbox keys that would collide with a generated key', () => {
  it('Should fold a group whose value repeats next to a value that looks generated', () => {
    const data = [
      { value: 'a', label: 'A first', role: 'One' },
      { value: 'a', label: 'A second', role: 'One' },
      { value: 'a#1', label: 'A hashed', role: 'One' },
      { value: 'b', label: 'B only', role: 'Two' }
    ];

    render(<Listbox data={getDataGroupBy(data, 'role')} groupBy="role" listItemAs={ListItem} />);

    expect(screen.getAllByRole('option')).toHaveLength(4);

    for (let cycle = 0; cycle < 3; cycle++) {
      fireEvent.click(screen.getByText('One'));
      expect(screen.getAllByRole('option').map(option => option.textContent)).toEqual(['B only']);
      fireEvent.click(screen.getByText('One'));
      expect(screen.getAllByRole('option')).toHaveLength(4);
    }
  });
});

describe('InputPicker whose option values match a group title', () => {
  it('Should hide a folded group when valueKey is the grouped field', () => {
    render(
      <InputPicker
        defaultOpen
        groupBy="role"
        valueKey="groupTitle"
        data={[
          { groupTitle: 'a', label: 'First', role: 'a' },
          { groupTitle: 'a#1', label: 'Second', role: 'a' },
          { groupTitle: 'b', label: 'Third', role: 'b' }
        ]}
      />
    );

    expect(screen.getAllByRole('option')).toHaveLength(3);

    for (let cycle = 0; cycle < 3; cycle++) {
      fireEvent.click(screen.getByText('a'));
      expect(screen.getAllByRole('option').map(option => option.textContent)).toEqual(['Third']);
      fireEvent.click(screen.getByText('a'));
      expect(screen.getAllByRole('option')).toHaveLength(3);
    }
  });
});

describe('Listbox value reads', () => {
  it('Should not read every option value when a virtualized list moves focus', () => {
    let reads = 0;
    const data = Array.from({ length: 1000 }, (_, index) => {
      const item = { label: `Item ${index}` };
      Object.defineProperty(item, 'value', {
        get() {
          reads++;
          return index;
        }
      });
      return item as { label: string; value: number };
    });

    const { rerender } = render(
      <Listbox data={data} virtualized listItemAs={ListItem} focusItemValue={0} rowHeight={36} />
    );

    reads = 0;
    rerender(
      <Listbox data={data} virtualized listItemAs={ListItem} focusItemValue={1} rowHeight={36} />
    );

    expect(reads).toBeLessThan(200);
  });
});
