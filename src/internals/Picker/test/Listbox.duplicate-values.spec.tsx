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
