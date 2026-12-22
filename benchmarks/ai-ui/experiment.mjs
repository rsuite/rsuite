import {
  cpSync,
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  rmSync,
  mkdtempSync,
  readdirSync
} from 'node:fs';
import { basename, join } from 'node:path';
import { variants, pilot, root, tasks } from './tasks.mjs';
import { observed } from './recipe-queries.mjs';
import { grade, matches } from './grade.mjs';
import { generate, createWork, probeSandbox, parseEvents } from './codex.mjs';
import {
  base,
  saveJSON,
  readJSON,
  digest,
  environment,
  experimentPath,
  external
} from './storage.mjs';
import { prepareMcp, probeMcp, serveDocs, snapshot, withRecipes } from './snapshot.mjs';
import { groups, schedule, fixedStudies, limit, markdown, summarize } from './report.mjs';
import { checkBaseline, freezeBenchmark, searchReport } from './search-retest.mjs';

async function launch(candidate = false) {
  const { chromium } = await import('playwright');
  return chromium.launch({ chromiumSandbox: candidate });
}

export async function verify(names, browser) {
  if (!browser && process.platform === 'darwin') external();
  const instance = browser || (await launch());
  try {
    for (const name of names) {
      for (const v of variants(name)) {
        const result = await grade(instance, name, v.code);
        if (!matches(result, v.expected))
          throw new Error(v.id + ' unexpected ' + JSON.stringify(result));
        console.log(
          v.id,
          v.expected
            ? 'rejected as expected: ' + result.error
            : 'PASS ' + result.checks.length + ' checks'
        );
      }
    }
  } finally {
    if (!browser) await instance.close();
  }
}

// Reserve before launching a paid process. Failed processes still consume a
// reservation. An interrupted attempt must never be silently re-generated.
export function reserve(ledger, slot, write = writeFileSync) {
  for (let i = 1; i <= limit; i++) {
    try {
      write(join(ledger, i + '.json'), JSON.stringify(slot), { flag: 'wx', mode: 0o600 });
      return i;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
  }
  throw new Error('Campaign budget exhausted');
}

function studySlots(study) {
  if (Object.hasOwn(fixedStudies, study)) return fixedStudies[study].schedule();
  switch (study) {
    case 'pilot':
      return schedule();
    case 'search-retest':
      return schedule(['search']);
    default:
      throw new Error('Unknown study');
  }
}

export function report(dir) {
  const metadata = readJSON(join(dir, 'environment.json'));
  const study = metadata.study ?? 'pilot';
  const records = [];
  for (const slot of studySlots(study)) {
    const folder = join(dir, slot.id);
    const file = join(folder, 'result.json');
    if (existsSync(file)) {
      const result = readJSON(file);
      if (result.id !== slot.id) throw new Error('Sample path mismatch');
      // A working UI can mask an unavailable treatment, e.g. falling back
      // to the Skill after the CLI refused all calls to the MCP server.
      if (result.stage !== 'environment') {
        const events = readFileSync(join(folder, 'events.jsonl'), 'utf8');
        const { tools, violation, completed } = parseEvents(
          events,
          slot.group,
          slot.format,
          slot.task
        );
        result.tools = tools;
        if (violation || !completed) {
          result.originalStage = result.stage;
          result.stage = 'environment';
          result.error = violation || 'Missing completed turn';
        }
      }
      const review = join(folder, 'review.json');
      if (existsSync(review)) {
        const { apiMisuse, reason } = readJSON(review);
        if (typeof apiMisuse !== 'boolean' || typeof reason !== 'string' || !reason.trim())
          throw new Error('Bad review ' + review);
        Object.assign(result, { apiMisuse, reason });
      }
      records.push(result);
    } else if (existsSync(join(folder, 'reserved.json'))) {
      records.push({ ...slot, stage: 'environment', error: 'Interrupted after reservation' });
    }
  }
  if (study === 'search-retest') return searchReport(dir, metadata, records);
  const summary = summarize(records, study);
  const text = markdown(summary);
  saveJSON(join(dir, 'report.json'), { metadata, summary, records });
  writeFileSync(join(dir, 'report.md'), text);
  console.log(text + '\nReports: ' + dir);
  return summary;
}

// Pin the pilot to its paid ledger even after a grader update. A different
// workspace hash must never silently buy a second set of the same samples.
export function latestExperiment(ledger = join(base, 'calls'), study = 'pilot') {
  if (!existsSync(ledger)) return;
  const numbers = readdirSync(ledger)
    .filter(name => /^[1-9]\d*\.json$/.test(name))
    .map(name => Number.parseInt(name, 10));
  for (const number of numbers.sort((a, b) => b - a)) {
    const { dir, study: kind = 'pilot' } = readJSON(join(ledger, number + '.json'));
    if (
      typeof dir !== 'string' ||
      !dir.startsWith(base + '/') ||
      !/^[a-f0-9]{16}$/.test(dir.slice(base.length + 1))
    )
      throw new Error('Invalid experiment ledger');
    if (kind === study) return dir;
  }
}

export async function run(slots, study = 'pilot') {
  const expected = studySlots(study);
  if (study === 'pilot') {
    const ids = new Set(slots.map(slot => slot.id));
    const selected = expected.filter(slot => ids.has(slot.id));
    if (!slots.length || JSON.stringify(slots) !== JSON.stringify(selected))
      throw new Error('Invalid pilot selection');
  } else if (JSON.stringify(slots) !== JSON.stringify(expected))
    throw new Error('Use the fixed ' + expected.length + ' slots for ' + study);
  external();
  const retest = study === 'search-retest';
  const followup = Object.hasOwn(fixedStudies, study);
  const preloaded = study === 'recipes';
  const discovery = study === 'discovery';
  const lookup = study === 'lookup';
  const names = followup ? fixedStudies[study].names : retest ? ['search'] : pilot;
  const previous = latestExperiment(undefined, study);
  if (previous && slots.every(slot => existsSync(join(previous, slot.id, 'reserved.json'))))
    return report(previous);
  const env = environment(study);
  const baseline = retest ? latestExperiment() : undefined;
  if (retest) checkBaseline(baseline, env);
  const metadata = retest
    ? { ...env, study, baseline: basename(baseline) }
    : followup
      ? { ...env, study }
      : env;
  if (previous && previous !== join(base, digest(JSON.stringify(metadata)).slice(0, 16))) {
    throw new Error('Restore the original inputs before resuming ' + previous);
  }
  const dir = experimentPath(metadata);
  const pending = slots.filter(slot => !existsSync(join(dir, slot.id, 'reserved.json')));
  if (!pending.length) return report(dir);
  const { docs, missingHooks } = snapshot();
  if (followup && missingHooks.length) throw new Error('Incomplete hook snapshot');
  console.log('Missing hook detail IDs:', missingHooks.join(', '));
  const browser = await launch(true);
  let server = { url: '' };
  let library;
  try {
    if (
      retest &&
      (missingHooks.length ||
        readJSON(join(baseline, 'verified.json')).browser !== browser.version())
    )
      throw new Error('Search retest requires complete hook documents and the pilot browser');
    if (!preloaded) {
      const cache = join(base, 'mcp-cache', digest(env.mcp + env.skill + env.node + process.arch));
      mkdirSync(cache, { recursive: true, mode: 0o700 });
      const mcp = prepareMcp(cache);
      const served = lookup ? withRecipes(docs) : docs;
      server = { ...(await serveDocs(served)), ...mcp };
      if (lookup) {
        await probeMcp(cache, mcp.entry, server.url, async client => {
          for (const name of names) {
            const { query, limit } = observed[name];
            const call = async (tool, args) => {
              const reply = await client.callTool({ name: tool, arguments: args });
              if (reply.isError) throw new Error('Failed ' + tool + ' for ' + name);
              return reply.content[0].text;
            };
            const results = JSON.parse(await call('list_recipes', { query, limit }));
            const recipeId = tasks[name].recipe;
            if (results.length !== 1 || results[0].id !== recipeId)
              throw new Error('Ambiguous recipe for ' + name);
            const direct = await call('find_recipe', { query });
            if (
              direct !== (await call('get_recipe', { recipeId })) ||
              JSON.parse(direct).code !== served.get('/react/recipes/' + recipeId + '.tsx')
            )
              throw new Error('Different sources for ' + name);
          }
        });
      } else if (!discovery) await probeMcp(cache, mcp.entry, server.url);
      if (discovery) {
        library = { ...(await serveDocs(withRecipes(docs))), ...mcp };
        for (const endpoint of [server, library]) {
          await probeMcp(cache, mcp.entry, endpoint.url, async client => {
            const reply = await client.callTool({ name: 'list_recipes', arguments: {} });
            const { resources } = await client.listResources();
            const hasRecipes = resources.some(r => r.uri.startsWith('rsuite://recipe/'));
            if (endpoint === server) {
              if (!reply.isError || hasRecipes) throw new Error('Recipe leaked to the control');
            } else {
              const items = JSON.parse(reply.content[0].text);
              if (!hasRecipes || !items.length) throw new Error('Recipe catalog unavailable');
              const source = await client.callTool({
                name: 'get_recipe',
                arguments: { recipeId: items[0].id }
              });
              if (!JSON.parse(source.content[0].text).code)
                throw new Error('Recipe source unavailable');
            }
          });
        }
      }
    }
    const sandboxGroups = preloaded || discovery || lookup ? ['A'] : groups;
    for (const [index, group] of sandboxGroups.entries()) {
      const probe = mkdtempSync(join(dir, 'probe-'));
      try {
        const task = names[index % names.length];
        const work = createWork(probe, { task, group }, docs);
        probeSandbox(work, group, server.url, task);
      } finally {
        rmSync(probe, { recursive: true, force: true });
      }
    }
    const checkFile = join(dir, 'verified.json');
    const stamp = { browser: browser.version(), mcp: server.hash, missingHooks };
    if (existsSync(checkFile)) {
      if (JSON.stringify(readJSON(checkFile)) !== JSON.stringify(stamp))
        throw new Error('Browser or MCP changed since verification');
    } else {
      await verify(names, browser);
      if (!retest) freezeBenchmark(dir, env.workspace);
      if (preloaded || discovery || lookup) {
        for (const path of [
          'docs/public/react/types',
          'docs/public/react/recipes',
          'skills/rsuite'
        ])
          cpSync(join(root, path), join(dir, 'baseline', path), { recursive: true });
        if (discovery || lookup) cpSync(server.entry, join(dir, 'baseline/mcp.mjs'));
      }
      saveJSON(checkFile, stamp);
    }
    mkdirSync(join(base, 'calls'), { recursive: true });
    for (const slot of pending) {
      if (JSON.stringify(environment(study)) !== JSON.stringify(env))
        throw new Error('Workspace or model changed during experiment');
      const folder = join(dir, slot.id);
      mkdirSync(folder, { mode: 0o700 });
      let work, number;
      try {
        work = createWork(folder, slot, docs);
        number = reserve(join(base, 'calls'), { ...slot, dir, study });
        saveJSON(join(folder, 'reserved.json'), { number });
      } catch (error) {
        if (!number) rmSync(folder, { recursive: true, force: true });
        throw error;
      }
      let record = { ...slot, number };
      try {
        console.log('Generating', slot.id, '(' + number + '/' + limit + ')');
        const sample = await generate(
          work,
          slot,
          env,
          slot.format === 'discovery' ? library : server
        );
        Object.assign(record, sample.record);
        if (sample.code !== undefined) {
          record.source = digest(sample.code);
          writeFileSync(join(folder, 'App.tsx'), sample.code, { mode: 0o600 });
          if (JSON.stringify(environment(study)) !== JSON.stringify(env))
            throw new Error('Environment drift');
          Object.assign(record, await grade(browser, slot.task, sample.code));
        }
      } catch (error) {
        record.stage = 'environment';
        record.error = error.message.slice(0, 500);
      }
      saveJSON(join(folder, 'result.json'), record);
      console.log(slot.id, record.stage, record.error || '');
      if (record.stage === 'environment')
        throw new Error('Paused on infrastructure or isolation failure: ' + record.error);
    }
  } finally {
    library?.close();
    server.close?.();
    await browser.close();
    report(dir);
  }
}

export function currentReport(id) {
  external();
  if (id && !/^[a-f0-9]{16}$/.test(id)) throw new Error('Invalid experiment ID');
  const dir = id ? join(base, id) : latestExperiment();
  if (!dir) throw new Error('No pilot attempts recorded');
  return report(dir);
}
