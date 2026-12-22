#!/usr/bin/env node
// Fetch props for a specific React Suite component.
// Usage: node get_component_props.mjs DatePicker [--compact]
import { parseArgs } from 'node:util';
import { compactProp } from './compact.mjs';
const BASE_URL = (process.env.RSUITE_BASE_URL || 'https://rsuitejs.com').replace(/\/+$/, '');

function toKebabCase(value) {
  return value
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

async function resolveComponentId(name) {
  const res = await fetch(`${BASE_URL}/api/types/index`);
  if (!res.ok) {
    throw new Error(`Failed to fetch component index (${res.status}).`);
  }
  const data = await res.json();
  const ids = (data?.components || []).map(c =>
    typeof c === 'string' ? c : c?.id || c?.name || ''
  );

  const lower = name.toLowerCase();
  const kebab = toKebabCase(name);
  const id = ids.find(id => id.toLowerCase() === lower || id === kebab);
  if (id) return { id };
  if (Object.hasOwn(data.componentNames ?? {}, name)) {
    return { id: data.componentNames[name], member: name };
  }
  return { id: kebab };
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { compact: { type: 'boolean' } }
  });
  const name = positionals[0]?.trim();
  if (!name || positionals.length !== 1)
    throw new Error('Usage: node get_component_props.mjs <ComponentNameOrId> [--compact]');
  const { id, member } = await resolveComponentId(name);
  const res = await fetch(`${BASE_URL}/api/types/${encodeURIComponent(id)}`);
  if (!res.ok) {
    console.error(`Component "${name}" (resolved as "${id}") not found (${res.status}).`);
    process.exit(1);
  }
  const data = await res.json();
  if (member && !Object.hasOwn(data, member)) throw new Error('Missing component ' + member);
  const result = member ? { [member]: data[member] } : data;
  if (values.compact && !/^use-/.test(id)) console.log(JSON.stringify(result, compactProp));
  else console.log(JSON.stringify(result, null, 2));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
