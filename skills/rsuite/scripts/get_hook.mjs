#!/usr/bin/env node
// Usage: node get_hook.mjs useAsyncSearch (or use-async-search)
const base = (process.env.RSUITE_BASE_URL || 'https://rsuitejs.com').replace(/\/+$/, '');

async function read(id) {
  const response = await fetch(base + '/api/types/' + encodeURIComponent(id));
  if (!response.ok) throw new Error('Could not load ' + id + ' (HTTP ' + response.status + ')');
  return response.json();
}

async function main() {
  const name = process.argv[2]?.trim();
  if (!name) throw new Error('Usage: node get_hook.mjs <hookNameOrId>');
  const id = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
  const { hooks } = await read('index');
  if (!hooks.includes(id))
    throw new Error('Unknown hook ' + name + '. Run list_hooks.mjs for available IDs.');
  const document = await read(id);
  if (!Object.values(document)[0]?.signature) throw new Error('Missing signature for ' + id);
  console.log(JSON.stringify(document, null, 2));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
