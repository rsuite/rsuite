import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compactProp } from '../../skills/rsuite/scripts/compact.mjs';
import { root, tasks } from './tasks.mjs';

const docs = join(root, 'docs/public/react');
const read = file => readFileSync(join(docs, file), 'utf8');
const api = id => JSON.parse(read('types/' + id + '.json'));

// Match the compact Skill representation without introducing a variable
// number of tool turns. The hook example is withheld on both sides.
export function recipeContext(task, format) {
  const { requires, recipe } = tasks[task];
  if (!recipe || !['api', 'recipe'].includes(format)) throw new Error('Invalid recipe comparison');
  const { componentNames } = api('index');
  const reference = ['RSuite v6 API reference:'];
  for (const name of requires) {
    if (name === 'Schema') continue; // Form.model covers Schema. There is no Schema props file.
    if (name === 'useAsyncSearch') {
      const hook = api('use-async-search');
      delete hook.useAsyncSearch.example;
      reference.push(JSON.stringify(hook));
    } else {
      reference.push(JSON.stringify(api(componentNames[name]), compactProp));
    }
  }
  if (format === 'recipe') {
    reference.push(
      'Related example. Adapt its patterns to the supplied task and types.',
      read('recipes/' + recipe + '.tsx')
    );
  }
  return reference.join('\n');
}
