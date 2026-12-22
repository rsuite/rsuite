#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { findRecipe } from './recipes.mjs';

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { code: { type: 'boolean' }, local: { type: 'boolean' } }
  });
  const result = await findRecipe(positionals.join(' '), values.local);
  if (values.code) {
    if ('matches' in result)
      throw new Error(
        result.matches.length
          ? 'Multiple recipes match. Refine the query or use get_recipe.mjs with an ID.'
          : 'No matching recipe'
      );
    process.stdout.write(result.code);
  } else console.log(JSON.stringify(result));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
