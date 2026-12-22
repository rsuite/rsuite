import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import {
  cpSync,
  existsSync,
  readFileSync,
  readdirSync,
  writeFileSync,
  renameSync,
  rmSync,
  mkdtempSync
} from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { once } from 'node:events';
import { base, digest } from './storage.mjs';
import { root } from './tasks.mjs';

export const docsDir = join(root, 'docs/public/react/types');
export const skillDir = join(root, 'skills/rsuite');
export const lookupTools = [
  'list_components',
  'list_hooks',
  'search_components',
  'get_component_props',
  'get_hook'
];
export const discoveryTools = [...lookupTools, 'list_recipes', 'get_recipe'];
export const recipeTools = ['list_recipes', 'get_recipe', 'find_recipe'];
export const lookupComparison = format => ['split', 'direct'].includes(format);
export const mcpOnly = format =>
  ['reference', 'discovery'].includes(format) || lookupComparison(format);
export function allowedTools(format) {
  if (lookupComparison(format)) return recipeTools;
  return format === 'discovery' ? discoveryTools : lookupTools;
}
const mcpDir = join(root, 'tooling/mcp');

export function snapshot(source = docsDir) {
  const docs = new Map();
  for (const file of readdirSync(source).sort()) {
    if (!/^[a-z\d-]+\.json$/i.test(file)) continue;
    const text = readFileSync(join(source, file), 'utf8');
    JSON.parse(text);
    docs.set('/api/types/' + file.slice(0, -5), text);
  }
  const index = JSON.parse(docs.get('/api/types/index'));
  const missing = kind => index[kind].filter(id => !docs.has('/api/types/' + id));
  if (missing('components').length) throw new Error('Incomplete component index');
  return { docs, missingHooks: missing('hooks') };
}

// Give only the discovery server a catalog. The control also lacks
// recipe resources, even if a client asks for them outside the tool list.
export function withRecipes(docs, dir = join(root, 'docs/public/react/recipes')) {
  const result = new Map(docs);
  const prefix = '/react/recipes/';
  const raw = readFileSync(join(dir, 'index.json'), 'utf8');
  result.set(prefix + 'index.json', raw);
  for (const { id } of JSON.parse(raw)) {
    if (!/^[a-z0-9-]+$/.test(id)) throw new Error('Invalid recipe ID');
    result.set(prefix + id + '.tsx', readFileSync(join(dir, id + '.tsx'), 'utf8'));
  }
  return result;
}

export async function serveDocs(docs) {
  const server = createServer((req, res) => {
    const data = docs.get(req.url);
    res.setHeader(
      'Content-Type',
      req.url.endsWith('.tsx') ? 'text/plain; charset=utf-8' : 'application/json'
    );
    if (req.method !== 'GET') return res.writeHead(405).end('{}');
    if (!data) return res.writeHead(404).end('{}');
    res.end(data);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return { url: 'http://127.0.0.1:' + server.address().port, close: () => server.close() };
}

// Skill subprocesses run without sockets. Supply the same GET responses as
// the MCP loopback server, including its 404s, without changing the scripts.
export function installSkill(work, docs) {
  cpSync(skillDir, join(work, 'rsuite'), { recursive: true });
  const shim = `const docs = new Map(${JSON.stringify([...docs])});
globalThis.fetch = async url => {
  const target = new URL(url);
  if (target.origin !== process.env.RSUITE_BASE_URL) throw new Error("Only the frozen API is available");
  const body = docs.get(target.pathname);
  return new Response(body ?? "{}", {status:body ? 200 : 404});
};`;
  writeFileSync(join(work, 'rsuite', 'offline.mjs'), shim);
}

export function prepareMcp(dir) {
  const target = join(dir, 'mcp');
  if (!existsSync(target)) {
    const stage = mkdtempSync(join(dir, 'build-'));
    try {
      const work = join(stage, 'tooling/mcp');
      for (const name of ['recipe-search.mjs', 'recipe-search.d.mts']) {
        cpSync(join(skillDir, 'scripts', name), join(stage, 'skills/rsuite/scripts', name));
      }
      for (const file of [
        'src',
        'package.json',
        'package-lock.json',
        'tsconfig.json',
        'build.mjs'
      ]) {
        cpSync(join(mcpDir, file), join(work, file), { recursive: true });
      }
      const options = {
        cwd: work,
        timeout: 180000,
        env:
          process.platform === 'darwin'
            ? { ...process.env, npm_config_cache: join(base, 'npm-cache') }
            : process.env,
        stdio: 'inherit'
      };
      execFileSync('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], options);
      execFileSync('npm', ['run', 'build'], options);
      renameSync(work, target);
    } finally {
      rmSync(stage, { recursive: true, force: true });
    }
  }
  const entry = join(target, 'dist/index.js');
  return { entry, hash: digest(readFileSync(entry)) };
}

export async function probeMcp(dir, entry, url, inspect) {
  const client = pathToFileURL(
    join(dir, 'mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/') + '/'
  );
  const { Client } = await import(new URL('index.js', client));
  const { StdioClientTransport } = await import(new URL('stdio.js', client));
  const connection = new Client({ name: 'rsuite-ai-pilot', version: '1.0.0' });
  try {
    await connection.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: [entry],
        env: { RSUITE_MCP_BASE_URL: url }
      })
    );
    const { tools } = await connection.listTools();
    for (const name of lookupTools) {
      if (!tools.some(tool => tool.name === name)) throw new Error('Missing MCP tool ' + name);
    }
    const result = await connection.callTool({
      name: 'get_component_props',
      arguments: { componentId: 'table' }
    });
    if (result.isError || !JSON.parse(result.content[0].text).Table)
      throw new Error('MCP table lookup failed');
    const hook = await connection.callTool({
      name: 'get_hook',
      arguments: { hookId: 'use-async-search' }
    });
    if (hook.isError || !JSON.parse(hook.content[0].text).useAsyncSearch?.signature)
      throw new Error('MCP hook lookup failed');
    if (inspect) await inspect(connection);
  } finally {
    await connection.close();
  }
}
