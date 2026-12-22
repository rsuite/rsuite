import { execFileSync, execFile } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directory, input, transfer, tasks } from './tasks.mjs';
import {
  installSkill,
  skillDir,
  allowedTools,
  recipeTools,
  lookupComparison,
  mcpOnly
} from './snapshot.mjs';
import { digest } from './storage.mjs';
import { recipeContext } from './recipe-context.mjs';
import { observed } from './recipe-queries.mjs';

const schema = {
  type: 'object',
  properties: { code: { type: 'string' } },
  required: ['code'],
  additionalProperties: false
};
const quote = JSON.stringify;
const config = (key, value) => ['-c', key + '=' + value];

export function profile(work) {
  const reads = [':minimal', work, process.execPath, '/System/Library/OpenSSL'];
  return [
    ...config(
      'permissions.bench.filesystem',
      '{' + reads.map(path => quote(path) + '="read"').join(',') + '}'
    ),
    ...config('permissions.bench.network.enabled', 'false')
  ];
}

function toolsEnv(work, group, url) {
  const env = {
    PATH: dirname(process.execPath) + ':/usr/bin:/bin',
    HOME: work,
    LANG: 'en_US.UTF-8',
    NODE_DISABLE_COMPILE_CACHE: '1'
  };
  if (group !== 'A') {
    env.RSUITE_BASE_URL = url;
    env.NODE_OPTIONS = '--import=' + pathToFileURL(join(work, 'rsuite/offline.mjs')).href;
  }
  return env;
}

function lookupInstruction(task, format) {
  const { query, limit } = observed[task];
  const method =
    format === 'split'
      ? 'Call list_recipes once with limit ' +
        limit +
        ', then call get_recipe once with the first result ID.'
      : 'Call find_recipe once to get the matching source directly.';
  return [
    'Use RSuite MCP to read a related example before answering. Use this exact query: ' +
      quote(query),
    method +
      ' Use no other tools, shell commands or resources. Adapt the example to the requirements.'
  ].join('\n');
}

export function prompt(task, group, format) {
  const paired = !!tasks[task]?.recipe;
  const discovery = mcpOnly(format);
  if (discovery && (!paired || group !== 'C'))
    throw new Error('Discovery requires MCP and a paired task');
  if (paired && !discovery && group !== 'A')
    throw new Error('Recipe comparisons require the tool-free sandbox');
  let context = '';
  let instruction;
  if (lookupComparison(format)) {
    context = recipeContext(task, 'api');
    instruction = lookupInstruction(task, format);
  } else if (discovery) {
    instruction =
      'All task inputs are below. You may use the available RSuite MCP tools to find relevant documentation or examples if helpful. Decide what to look up. Do not use other tools, shell commands or resources.';
  } else if (paired) {
    context = recipeContext(task, format);
    instruction = 'Everything needed is in this prompt. Do not use any tools or shell commands.';
  } else {
    if (group !== 'A')
      context =
        '\nThe installed RSuite skill follows. Its scripts are available under rsuite/scripts/.\n' +
        readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    instruction =
      transfer.includes(task) && group === 'A'
        ? 'All inputs are below. No RSuite scripts, MCP resources or lookup tools are installed. Do not search for them. Shell use is limited to reading TASK.md and types.ts with cat.'
        : 'All inputs are below. Shell use is limited to reading TASK.md and types.ts or running installed RSuite lookup scripts. Use available RSuite tools as needed.';
  }
  const lookup =
    group === 'C'
      ? 'the RSuite MCP get_component_props tool with compact set to ' + (format === 'compact')
      : 'node rsuite/scripts/get_component_props.mjs <name>' +
        (format === 'compact' ? ' --compact' : ' without the --compact flag');
  return [
    'Implement exactly one App.tsx. Return its raw source in the code property, without Markdown.',
    'Use named imports from rsuite, React from react and provided types from ./types. The host uses react-jsx with noUnusedLocals and noUnusedParameters. Do not inspect other projects, run tests, build, or repair after feedback.',
    instruction,
    input(task, 'TASK.md'),
    '// types.ts',
    input(task, 'types.ts'),
    context,
    ...(format && !paired
      ? [
          'For this run, look up each of these components exactly once using ' +
            lookup +
            ': ' +
            tasks[task].requires.join(', ') +
            '. Use no other tools.'
        ]
      : [])
  ].join('\n');
}

export function createWork(folder, slot, docs) {
  const work = join(folder, 'input');
  mkdirSync(work, { mode: 0o700 });
  for (const file of ['TASK.md', 'types.ts'])
    writeFileSync(join(work, file), input(slot.task, file));
  if (slot.group !== 'A' && !mcpOnly(slot.format)) installSkill(work, docs);
  writeFileSync(join(folder, 'schema.json'), quote(schema));
  return work;
}

export function probeSandbox(work, group, url, task = 'members') {
  const settings = profile(work);
  const run = args =>
    execFileSync(
      'codex',
      ['sandbox', '-C', work, '-P', 'bench', ...settings, '--', process.execPath, ...args],
      {
        cwd: work,
        env: {
          ...process.env,
          ...toolsEnv(work, group, url),
          PATH: process.env.PATH,
          HOME: process.env.HOME
        },
        encoding: 'utf8',
        timeout: 12000,
        killSignal: 'SIGKILL'
      }
    );
  const denied = join(directory, task, 'App.tsx');
  run([
    '-e',
    `
   const fs=require('node:fs');
   fs.readFileSync('types.ts');
   try {fs.readFileSync(process.argv[1]);throw new Error('Reference leak');}
   catch(e){if(!['EPERM','EACCES'].includes(e.code)) throw e;}
 `,
    denied
  ]);
  if (group !== 'A' && !run(['rsuite/scripts/get_component_props.mjs', 'Table']).includes('Table'))
    throw new Error('Skill lookup failed');
  if (group !== 'A') {
    const hook = JSON.parse(run(['rsuite/scripts/get_hook.mjs', 'useAsyncSearch']));
    if (!hook.useAsyncSearch?.signature) throw new Error('Skill hook lookup failed');
  }
}

export function argsFor(work, group, env, server, format) {
  const shell = Object.entries(toolsEnv(work, mcpOnly(format) ? 'A' : group, server.url))
    .map(([k, v]) => k + '=' + quote(v))
    .join(',');
  const args = [
    'exec',
    '--ignore-user-config',
    '--ephemeral',
    '--no-subagents',
    '--json',
    '--skip-git-repo-check',
    '--disable',
    'plugins',
    '--disable',
    'apps',
    '--disable',
    'memories',
    '--disable',
    'external_agent_memory_import',
    '--disable',
    'shell_snapshot',
    '--enable',
    'skip_host_skill_discovery',
    ...config('project_doc_max_bytes', '0'),
    '-C',
    work,
    '-m',
    env.model,
    ...config('model_reasoning_effort', quote(env.effort)),
    ...config('web_search', '"disabled"'),
    ...config('approval_policy', '"never"'),
    ...config('allow_login_shell', 'false'),
    ...profile(work),
    ...config('default_permissions', '"bench"'),
    ...config('shell_environment_policy.inherit', '"none"'),
    ...config('shell_environment_policy.set', '{' + shell + '}'),
    '--output-schema',
    join(dirname(work), 'schema.json'),
    '-o',
    join(dirname(work), 'answer.json')
  ];
  if (mcpOnly(format)) args.push('--disable', 'shell_tool');
  if (group === 'C') {
    const allowed = allowedTools(format);
    args.push(
      ...config('mcp_servers.rsuite.command', quote(process.execPath)),
      ...config('mcp_servers.rsuite.args', quote([server.entry])),
      ...config('mcp_servers.rsuite.env', '{RSUITE_MCP_BASE_URL=' + quote(server.url) + '}'),
      ...config('mcp_servers.rsuite.enabled_tools', quote(allowed)),
      ...allowed.flatMap(tool =>
        config('mcp_servers.rsuite.tools.' + tool + '.approval_mode', '"approve"')
      ),
      ...config('mcp_servers.rsuite.required', 'true')
    );
  }
  return [...args, '-'];
}

export function parseEvents(stdout, group, format, task) {
  const tools = { commands: 0, scripts: 0, mcp: 0, failedMcp: 0, lookups: [] };
  if (mcpOnly(format)) tools.recipes = [];
  let usage = null,
    violation = null,
    completed = false,
    failure;
  for (const line of stdout.trim().split('\n').filter(Boolean)) {
    const event = JSON.parse(line);
    if (event.type === 'turn.completed') {
      completed = true;
      usage = event.usage ?? null;
    }
    if (event.type === 'turn.failed' || event.type === 'error')
      failure = event.error?.message || event.message;
    if (event.type !== 'item.completed') continue;
    const item = event.item;
    if (item.type === 'mcp_tool_call') {
      if (group !== 'C' || item.server !== 'rsuite') violation = 'Unexpected MCP server';
      const allowed = allowedTools(format);
      if (mcpOnly(format) && !allowed.includes(item.tool)) violation = 'Unexpected MCP tool';
      tools.mcp++;
      if (item.status === 'failed' || item.error || item.result?.isError) {
        tools.failedMcp++;
        if (
          /requires approval|transport closed|failed to connect|timed out|connection refused/i.test(
            item.error?.message || ''
          )
        )
          violation = 'MCP unavailable: ' + item.error.message.slice(0, 200);
      } else if (mcpOnly(format) && recipeTools.includes(item.tool)) {
        try {
          const value = JSON.parse(item.result.content[0].text);
          if (item.tool === 'list_recipes') {
            tools.recipes.push({
              tool: item.tool,
              query: item.arguments?.query ?? '',
              ...(lookupComparison(format) && { limit: item.arguments?.limit }),
              ids: value.map(r => r.id)
            });
          } else {
            if (
              (item.tool === 'get_recipe' &&
                (item.arguments?.recipeId ?? item.arguments?.id)?.trim() !== value.id) ||
              typeof value.code !== 'string'
            )
              throw new Error('Mismatched source');
            tools.recipes.push({
              tool: item.tool,
              ...(item.tool === 'find_recipe' && { query: item.arguments?.query }),
              id: value.id,
              source: digest(value.code)
            });
          }
        } catch {
          violation = 'Invalid recipe response';
        }
      }
      tools.lookups.push(item.tool);
    } else if (item.type === 'command_execution') {
      tools.commands++;
      if (mcpOnly(format)) violation = 'Shell use in MCP comparison';
      const match = item.command.match(
        /(?:list_components|list_hooks|search_components|get_component_props|get_hook)\.mjs/g
      );
      const readInput = /\bcat\s+(?:(?:\.\/)?(?:TASK\.md|types\.ts)\s*)+['"]?$/.test(item.command);
      if (
        (!readInput && (group === 'A' || !match)) ||
        /\b(?:tsc|vitest|playwright|npm|esbuild|vite)\b/.test(item.command)
      )
        violation = 'Unexpected command';
      if (match) {
        tools.scripts += match.length;
        tools.lookups.push(...match);
      }
    } else if (['file_change', 'web_search', 'collab_tool_call'].includes(item.type))
      violation = 'Unexpected tool ' + item.type;
  }
  if ((format === 'api' || format === 'recipe') && (tools.commands || tools.mcp))
    violation = 'Tool use in a preloaded recipe comparison';
  if (completed && lookupComparison(format) && !violation) {
    const [first, second] = tools.recipes;
    const requested = observed[task];
    const split = format === 'split';
    const source = split ? second : first;
    if (
      !requested ||
      tools.failedMcp ||
      tools.mcp !== (split ? 2 : 1) ||
      first?.query !== requested.query ||
      source?.id !== tasks[task].recipe ||
      (split
        ? first.tool !== 'list_recipes' ||
          first.limit !== requested.limit ||
          first.ids[0] !== source.id ||
          second.tool !== 'get_recipe'
        : first.tool !== 'find_recipe')
    ) {
      violation = 'Recipe lookup did not follow the assigned protocol';
    }
  }
  return { usage, tools, completed, violation, failure };
}

export async function generate(work, slot, env, server) {
  const folder = dirname(work);
  const request = prompt(slot.task, slot.group, slot.format);
  writeFileSync(join(folder, 'prompt.txt'), request);
  const started = Date.now();
  // The parent must keep serving MCP requests while the CLI is running.
  const result = await new Promise(resolve => {
    const child = execFile(
      'codex',
      argsFor(work, slot.group, env, server, slot.format),
      {
        cwd: work,
        encoding: 'utf8',
        timeout: 600000,
        killSignal: 'SIGKILL',
        maxBuffer: 16 * 1024 * 1024
      },
      (error, stdout, stderr) => resolve({ error, stdout, stderr, status: error ? 1 : 0 })
    );
    child.stdin.on('error', () => {}); // Early CLI exit is handled by the callback.
    child.stdin.end(request);
  });
  const durationMs = Date.now() - started;
  writeFileSync(join(folder, 'events.jsonl'), result.stdout || '', { mode: 0o600 });
  const { failure, ...stats } = parseEvents(
    result.stdout || '',
    slot.group,
    slot.format,
    slot.task
  );
  const record = { ...stats, durationMs };
  if (result.status !== 0 || !stats.completed || stats.violation) {
    const detail = failure || result.stderr || '';
    const reason =
      stats.violation ||
      (result.error?.killed
        ? 'CLI timeout'
        : /(rate limit|quota|429)/i.test(detail)
          ? 'Rate limited'
          : /auth|login|401/i.test(detail)
            ? 'Authentication failed'
            : detail.trim().split('\n').at(-1)?.slice(0, 350) || 'Codex process failed');
    return { record: { ...record, stage: 'environment', error: reason } };
  }
  try {
    const answer = JSON.parse(readFileSync(join(folder, 'answer.json'), 'utf8'));
    if (typeof answer.code !== 'string') throw new Error('Missing source');
    return { record, code: answer.code };
  } catch {
    return { record: { ...record, stage: 'format', error: 'Malformed structured answer' } };
  }
}
