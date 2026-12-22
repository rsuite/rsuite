#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { listRecipes } from './recipes.mjs';

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { local: { type: 'boolean' }, limit: { type: 'string' } }
  });
  if (values.limit !== undefined && !/^[1-9]\d*$/.test(values.limit))
    throw new Error('Expected a positive integer limit');
  const limit = values.limit === undefined ? undefined : Number(values.limit);
  console.log(JSON.stringify(await listRecipes(positionals.join(' '), values.local, limit)));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
