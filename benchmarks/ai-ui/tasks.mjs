import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const directory = fileURLToPath(new URL('.', import.meta.url));
export const root = resolve(directory, '../..');

// Mutations with an expected error must reach the named business assertion.
// A mutation with no error is an alternate implementation that should pass.
const initialTasks = {
  members: {
    requires: ['Table', 'Pagination', 'Modal'],
    controls: [
      ['setPage(1);', '', 'Expected rows:'],
      ['onSave(editing.id, email)', 'onSave(4, email)', 'Wrong first submission']
    ]
  },
  registration: {
    requires: ['Form', 'Schema'],
    controls: [
      ['setBusy(true);', 'setBusy(false);', 'Availability was not guarded'],
      [
        'await register(value);',
        'await register({...value,name:"Wrong"});',
        'Wrong account or duplicate'
      ]
    ]
  },
  search: {
    requires: ['SelectPicker', 'useAsyncSearch'],
    controls: [
      ['setQuery(text), 200', 'setQuery(text), 0', 'No debounce'],
      ['choose(null);', 'choose(1);', 'Clear did not reset selection']
    ]
  },
  orders: {
    requires: ['Table', 'DateRangePicker', 'CheckPicker'],
    controls: [
      ['day(placed) <=', 'day(placed) <', 'Expected orders O-23,O-45,O-67'],
      ['setSelected([]);', '', 'Expected orders O-18,O-23,O-45,O-67,O-92'],
      ['<DateRangePicker ', '<DateRangePicker showOneCalendar ']
    ]
  },
  permissions: {
    requires: ['Tree', 'CheckTreePicker'],
    controls: [
      ['disabledItemValues={disabled}', 'disabledItemValues={[]}', 'Operations must be disabled'],
      [
        'onCascadeChange={setGrants}',
        'onCascadeChange={()=>setGrants(initial)}',
        'Expected granted leaves'
      ]
    ]
  }
};
const transferTasks = {
  remote: {
    requires: ['Table', 'Pagination'],
    controls: [
      ['setPage(1);', '', 'Expected request 1 desc'],
      ['current = false;', 'current = true;', 'Older response replaced the latest rows']
    ]
  },
  confirmation: {
    requires: ['Form', 'Schema'],
    controls: [
      [".proxy(['repeat'])", '', 'Password change did not revalidate confirmation'],
      [
        'save(value.password)',
        '(save(value.password), save(value.password))',
        'Wrong password or duplicate submission'
      ]
    ]
  },
  zone: {
    requires: ['Cascader'],
    controls: [
      ['choose(code);', 'choose(code || null);', 'Expected numeric leaf zero'],
      ['commit(null)', 'setValue(null)', 'Reset did not clear the stored ID']
    ]
  }
};
const compactTasks = {
  stock: {
    requires: ['Table', 'NumberInput', 'Button'],
    controls: [
      [' && count >= 0', '', 'Invalid stock submitted'],
      ['setFailed(true);', 'setDraft(null); setFailed(true);', 'Draft lost on failure'],
      ['const inline = true;', 'const inline = false;']
    ]
  },
  notifications: {
    requires: ['Toggle', 'CheckPicker', 'Button'],
    controls: [
      ['save(enabled ? ids : [])', 'save(ids)', 'Disabled channels submitted'],
      [
        'onChange={setEnabled}',
        'onChange={next=>{ setIds([]); setEnabled(next); }}',
        'Edited choices lost'
      ]
    ]
  }
};
const recipeTasks = {
  supplier: {
    recipe: 'remote-select',
    requires: ['Input', 'SelectPicker', 'Button', 'useAsyncSearch'],
    controls: [
      ['.filter(item => !item.suspended)', '', 'Suspended supplier appeared'],
      ['setCode(null);', '', 'Draft survived a new query']
    ]
  },
  voucher: {
    recipe: 'registration-form',
    requires: ['Form', 'Schema', 'Button'],
    controls: [
      ['setOffer(null);', '', 'Seat edit kept stale ticket'],
      ['redeem(offer.ticket, offer.seats)', "redeem('wrong', offer.seats)", 'Wrong redemption']
    ]
  },
  outages: {
    recipe: 'order-filters',
    requires: ['DateRangePicker', 'CheckPicker', 'Table', 'Button'],
    controls: [
      ['day(row.start) <=', 'day(row.start) <', 'Missing outages W-28,W-31,W-42,W-55,W-78'],
      [
        '() => setRange(null)',
        '() => {setRange(null);setSites([])}',
        'Missing outages W-28,W-31,W-42,W-55,W-67'
      ]
    ]
  },
  audience: {
    recipe: 'tree-permissions',
    requires: ['CheckTreePicker', 'Button'],
    controls: [
      ['disabledItemValues={muted}', 'disabledItemValues={[]}', 'Muted leaf enabled'],
      ['.sort((a, b) => a - b)', '', 'Wrong delivery order or IDs']
    ]
  }
};
export const pilot = Object.keys(initialTasks);
export const transfer = Object.keys(transferTasks);
export const compact = Object.keys(compactTasks);
export const recipes = Object.keys(recipeTasks);
export const tasks = { ...initialTasks, ...transferTasks, ...compactTasks, ...recipeTasks };
export function input(task, file) {
  if (!Object.hasOwn(tasks, task)) throw new Error('Unknown task ' + task);
  return readFileSync(join(directory, task, file), 'utf8');
}
export function variants(task) {
  const code = input(task, 'App.tsx');
  return [
    { task, code, id: task },
    ...tasks[task].controls.map(([from, to, expected], i) => {
      if (code.split(from).length !== 2)
        throw new Error('Ambiguous or stale control: ' + task + ' ' + from);
      return { task, code: code.replace(from, to), expected, id: task + '-' + (i + 1) };
    })
  ];
}
