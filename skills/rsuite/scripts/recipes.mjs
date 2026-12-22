import { readFile } from 'node:fs/promises';
import { searchRecipes } from './recipe-search.mjs';

const base = (process.env.RSUITE_BASE_URL || 'https://rsuitejs.com').replace(/\/+$/, '');

async function read(file, local) {
  if (local) {
    const dir = new URL('../../../docs/public/react/recipes/', import.meta.url);
    return readFile(new URL(file, dir), 'utf8');
  }
  const response = await fetch(base + '/react/recipes/' + file);
  if (!response.ok) throw new Error('Could not load ' + file + ' (HTTP ' + response.status + ')');
  return response.text();
}

export async function listRecipes(query = '', local = false, limit) {
  const index = JSON.parse(await read('index.json', local));
  return searchRecipes(index, query, limit);
}

export async function getRecipe(id, local = false) {
  const recipe = (await listRecipes('', local)).find(item => item.id === id);
  if (!recipe) throw new Error('Unknown recipe ' + id + '. Run list_recipes.mjs to find an ID.');
  return withSource(recipe, local);
}

export async function findRecipe(query, local = false) {
  if (typeof query !== 'string' || !query.trim()) throw new Error('Expected a non-empty query');
  const matches = await listRecipes(query, local);
  return matches.length === 1 ? withSource(matches[0], local) : { matches };
}

async function withSource(recipe, local) {
  const { id } = recipe;
  if (typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id)) throw new Error('Invalid recipe ID');
  const code = await read(id + '.tsx', local);
  if (!code.includes('export default function '))
    throw new Error('Invalid recipe source for ' + id);
  return { ...recipe, code };
}
