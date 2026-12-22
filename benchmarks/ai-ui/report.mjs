import { pilot, transfer, compact, recipes, tasks as definitions } from './tasks.mjs';
export const groups = ['A', 'B', 'C'];
export const limit = 240;

export function schedule(names = pilot, selected = groups, repeat = 3) {
  if (!Number.isInteger(repeat) || repeat < 1 || repeat > 3)
    throw new Error('Repeat must be 1 to 3');
  if (!names.every(name => pilot.includes(name)) || !selected.every(g => groups.includes(g)))
    throw new Error('Only pilot tasks and groups A/B/C are open');
  return rotate(pilot, names, selected, repeat);
}

export function transferSchedule() {
  return rotate(transfer, transfer, groups, 1);
}

const pairs = ['B-full', 'B-compact', 'C-full', 'C-compact'];
export function compactSchedule() {
  const order = ['B-full', 'C-compact', 'C-full', 'B-compact'];
  return compact.flatMap((task, i) =>
    (i ? [...order].reverse() : order).map(pair => {
      const [group, format] = pair.split('-');
      return { task, group, trial: 1, format, id: task + '-' + pair };
    })
  );
}

const formats = ['api', 'recipe'];
const channels = ['reference', 'discovery'];
const routes = ['split', 'direct'];
function pairedSchedule(group, columns) {
  // Balance which side goes first across the four workflows.
  return recipes.flatMap((task, index) => {
    const order = index === 1 || index === 2 ? [...columns].reverse() : columns;
    return order.map(format => ({ task, group, trial: 1, format, id: task + '-' + format }));
  });
}
export const recipeSchedule = () => pairedSchedule('A', formats);
export const discoverySchedule = () => pairedSchedule('C', channels);
export const lookupSchedule = () => pairedSchedule('C', routes);

export const fixedStudies = {
  transfer: { names: transfer, schedule: transferSchedule, columns: groups },
  compact: { names: compact, schedule: compactSchedule, columns: pairs },
  recipes: { names: recipes, schedule: recipeSchedule, columns: formats, paired: true },
  discovery: { names: recipes, schedule: discoverySchedule, columns: channels, paired: true },
  lookup: { names: recipes, schedule: lookupSchedule, columns: routes, paired: true }
};

function rotate(suite, names, selected, repeat) {
  const slots = [];
  for (let trial = 1; trial <= repeat; trial++)
    for (const task of names) {
      const start = (suite.indexOf(task) + trial - 1) % groups.length;
      for (let i = 0; i < groups.length; i++) {
        const group = groups[(i + start) % groups.length];
        if (selected.includes(group))
          slots.push({ task, group, trial, id: [task, group, trial].join('-') });
      }
    }
  return slots;
}

export function usageStats(rows, split = false) {
  const usage = rows
    .map(r => r.usage)
    .filter(u => Number.isFinite(u?.input_tokens) && Number.isFinite(u?.output_tokens));
  const total = usage.reduce((sum, u) => sum + u.input_tokens + u.output_tokens, 0);
  const cacheKnown = usage.length > 0 && usage.every(u => Number.isFinite(u.cached_input_tokens));
  const times = rows
    .map(r => r.durationMs)
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
  const medianMs = times.length
    ? (times[Math.floor(times.length / 2)] + times[Math.floor((times.length - 1) / 2)]) / 2
    : null;
  return {
    tokenSamples: usage.length,
    ...(split && {
      inputTokens: usage.length ? usage.reduce((sum, u) => sum + u.input_tokens, 0) : null,
      outputTokens: usage.length ? usage.reduce((sum, u) => sum + u.output_tokens, 0) : null
    }),
    tokens: usage.length ? total : null,
    tokensWithoutCache: cacheKnown
      ? total - usage.reduce((sum, u) => sum + u.cached_input_tokens, 0)
      : null,
    meanTokens: usage.length ? Math.round(total / usage.length) : null,
    medianMs,
    commands: rows.reduce((n, r) => n + (r.tools?.commands ?? 0), 0),
    mcp: rows.reduce((n, r) => n + (r.tools?.mcp ?? 0), 0)
  };
}

function stats(rows, followup, split) {
  const valid = rows.filter(r => r.stage !== 'environment');
  const pass = valid.filter(r => r.stage === 'pass').length;
  const compiled = valid.filter(r => ['workflow', 'pass'].includes(r.stage)).length;
  const usage = usageStats(rows, split);
  const { medianMs, tokenSamples, meanTokens } = usage;
  const api = valid.filter(r => r.apiMisuse === true).length;
  const checked = valid.filter(r => typeof r.apiMisuse === 'boolean').length;
  return {
    attempts: rows.length,
    valid: valid.length,
    environment: rows.length - valid.length,
    pass,
    compiled,
    api,
    checked,
    ...(followup ? usage : { medianMs, tokenSamples, meanTokens }),
    scriptSamples: valid.filter(r => r.tools?.scripts > 0).length,
    mcpSamples: valid.filter(r => r.tools?.mcp > 0).length
  };
}

// A search, a returned source and a source chosen from a previous
// result are distinct events. None proves that the model used the code.
function discoveryStats(records) {
  return records
    .filter(r => r.format === 'discovery' && r.stage !== 'environment')
    .map(r => {
      const expected = definitions[r.task].recipe;
      const shown = new Set();
      const sources = [];
      let searches = 0,
        first,
        selected = false;
      for (const event of r.tools?.recipes ?? []) {
        if (event.tool === 'list_recipes') {
          if (!searches) first = event.ids[0] ?? null;
          searches++;
          for (const id of event.ids) shown.add(id);
        } else if (event.tool === 'get_recipe') {
          sources.push(event.id);
          if (event.id === expected && shown.has(expected)) selected = true;
        }
      }
      return {
        task: r.task,
        expected,
        searches,
        first,
        sources,
        selected,
        pass: r.stage === 'pass'
      };
    });
}
export function summarize(records, study = 'pilot') {
  const fixed = Object.hasOwn(fixedStudies, study) && fixedStudies[study];
  const followup = !!fixed;
  const names = fixed ? fixed.names : pilot;
  const slots = fixed ? fixed.schedule() : schedule();
  const column = r => {
    if (fixed.paired) return r.format;
    if (study === 'compact') return r.group + '-' + r.format;
    return r.group;
  };
  const expected = new Map(slots.map(slot => [slot.id, slot]));
  const counts = new Map();
  for (const r of records) {
    const slot = expected.get(r.id);
    if (
      !slot ||
      slot.group !== r.group ||
      slot.task !== r.task ||
      slot.trial !== r.trial ||
      slot.format !== r.format ||
      !['environment', 'format', 'types', 'build', 'workflow', 'pass'].includes(r.stage)
    )
      throw new Error('Invalid or duplicate sample ' + r.id);
    expected.delete(r.id);
    if (!['pass', 'environment'].includes(r.stage)) {
      const reason =
        r.stage + ' / ' + (r.reason || r.diagnostics?.[0]?.code || r.error || 'Unknown');
      counts.set(reason, (counts.get(reason) || 0) + 1);
    }
  }
  const byGroup = rows =>
    Object.fromEntries(
      (fixed ? fixed.columns : groups).map(g => [
        g,
        stats(
          rows.filter(r => column(r) === g),
          followup,
          fixed.paired
        )
      ])
    );
  const summary = byGroup(records);
  const tasks = Object.fromEntries(names.map(t => [t, byGroup(records.filter(r => r.task === t))]));
  let paired;
  if (fixed.paired) {
    // An interrupted reservation or a missing usage report must not put
    // different sets of tasks on the two sides of a token comparison.
    const valid = names.filter(t => fixed.columns.every(f => tasks[t][f].valid === 1));
    const measured = valid.filter(t => fixed.columns.every(f => tasks[t][f].tokenSamples === 1));
    paired = {
      valid,
      measured,
      outcomes: byGroup(records.filter(r => valid.includes(r.task))),
      usage: byGroup(records.filter(r => measured.includes(r.task)))
    };
  }
  return {
    ...(followup && { study }),
    ...(paired && { paired }),
    ...(study === 'discovery' && { discovery: discoveryStats(records) }),
    groups: summary,
    tasks,
    missing: expected.size,
    sampleGate: !followup && !expected.size && groups.every(g => summary[g].valid >= 13),
    failures: [...counts].sort((a, b) => b[1] - a[1]).slice(0, 10)
  };
}
function ratio(n, total) {
  return total ? n + '/' + total + ' (' + ((100 * n) / total).toFixed(1) + '%)' : '—';
}
export function markdown(report) {
  const followup = !!report.study;
  const lines = [
    {
      lookup: '# Separate search and retrieval versus one recipe lookup',
      discovery: '# Optional recipe discovery through MCP',
      recipes: '# Compact API context with and without a recipe',
      compact: '# Full and compact lookups',
      transfer: '# RSuite AI · new workflows'
    }[report.study] ?? '# RSuite AI pilot',
    '',
    '| Group | Valid | Environment failures | Compiled | Workflow | API misuse (reviewed) | Mean tokens (n) | Median ms | Script / MCP samples |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|'
  ];
  for (const [group, r] of Object.entries(report.groups)) {
    lines.push(
      [
        '',
        group,
        r.valid,
        r.environment,
        ratio(r.compiled, r.valid),
        ratio(r.pass, r.valid),
        ratio(r.api, r.checked),
        (r.meanTokens ?? '—') + ' (' + r.tokenSamples + ')',
        r.medianMs ?? '—',
        r.scriptSamples + ' / ' + r.mcpSamples,
        ''
      ]
        .join(' | ')
        .trim()
    );
  }
  if (followup) {
    lines.push(
      '',
      '| Group | Total tokens | Excluding cached input | Mean excluding cached input | Shell / MCP calls |',
      '|---|---:|---:|---:|---:|'
    );
    for (const [group, r] of Object.entries(report.groups)) {
      const mean =
        r.tokensWithoutCache === null ? '—' : Math.round(r.tokensWithoutCache / r.tokenSamples);
      lines.push(
        '| ' +
          [
            group,
            r.tokens ?? '—',
            r.tokensWithoutCache ?? '—',
            mean,
            r.commands + ' / ' + r.mcp
          ].join(' | ') +
          ' |'
      );
    }
  }
  if (report.discovery) {
    lines.push(
      '',
      '## Successful recipe lookups in valid attempts',
      '',
      '| Task | Searches | First result | Retrieved | Expected source from prior results | Workflow |',
      '|---|---:|---|---|---|---|'
    );
    for (const r of report.discovery) {
      const cells = [
        r.task,
        r.searches,
        r.first ?? '—',
        r.sources.join(', ') || '—',
        r.selected ? 'yes' : 'no',
        r.pass ? 'pass' : 'fail'
      ];
      lines.push('| ' + cells.join(' | ') + ' |');
    }
  }
  if (report.paired) {
    const { valid, measured, outcomes, usage } = report.paired;
    lines.push(
      '',
      '## Complete pairs',
      '',
      'Workflow pairs (' + valid.length + ') include ' + (valid.join(', ') || 'no tasks') + '.',
      'Token pairs (' + measured.length + ') include ' + (measured.join(', ') || 'no tasks') + '.',
      '',
      '| Context | Workflow | Input | Output | Total | Excluding cached input |',
      '|---|---:|---:|---:|---:|---:|'
    );
    for (const format of Object.keys(usage)) {
      const row = usage[format];
      const cells = [
        format,
        ratio(outcomes[format].pass, valid.length),
        row.inputTokens,
        row.outputTokens,
        row.tokens,
        row.tokensWithoutCache
      ];
      lines.push('| ' + cells.map(cell => cell ?? '—').join(' | ') + ' |');
    }
    lines.push('', '## All workflow results');
  }
  const headings = Object.keys(report.groups);
  lines.push(
    '',
    '| Task | ' + headings.join(' | ') + ' |',
    '|---|' + '---|'.repeat(headings.length)
  );
  for (const [task, byGroup] of Object.entries(report.tasks)) {
    lines.push(
      '| ' +
        task +
        ' | ' +
        Object.values(byGroup)
          .map(r => ratio(r.pass, r.valid))
          .join(' | ') +
        ' |'
    );
  }
  lines.push(
    '',
    report.missing +
      ' unfilled slots. ' +
      (followup
        ? 'The original pilot remains closed to expansion.'
        : report.sampleGate
          ? 'Sample threshold met. Review isolation and actionable failures before expansion.'
          : 'Keep the pilot closed to expansion.'),
    '',
    followup
      ? 'One attempt per task and group. Workflow denominators exclude environment failures. Missing measurements are shown as —.'
      : 'Three attempts per task are exploratory. Small differences can reflect sampling variation. Missing measurements are shown as —.',
    '',
    '## Most frequent failures',
    ''
  );
  for (const [reason, count] of report.failures)
    lines.push('- ' + count + ' × ' + reason.replace(/[<>\r\n]/g, ' ').slice(0, 160));
  return lines.join('\n') + '\n';
}
