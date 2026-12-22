#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { getRecipe } from './recipes.mjs';

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { code: { type: 'boolean' }, local: { type: 'boolean' } }
  });
  if (positionals.length !== 1 || !positionals[0].trim())
    throw new Error('Usage: node get_recipe.mjs <recipeId> [--code] [--local]');
  const recipe = await getRecipe(positionals[0].trim(), values.local);
  if (values.code) process.stdout.write(recipe.code);
  else console.log(JSON.stringify(recipe));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
