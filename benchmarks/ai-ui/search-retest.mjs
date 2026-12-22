import assert from 'node:assert/strict';
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { prompt } from './codex.mjs';
import { groups, schedule, summarize, usageStats } from './report.mjs';
import { base, digest, fingerprint, readJSON, saveJSON } from './storage.mjs';
import { directory, root } from './tasks.mjs';

const searchFiles = [
  'search/TASK.md',
  'search/types.ts',
  'search/host.tsx',
  'search/App.tsx',
  'grade.mjs',
  'browser.tsx',
  'build.mjs',
  'tsconfig.json'
];

// Reconstruct the pilot workspace hash with its original runner and today's
// SDK. A changed SDK or a damaged archive makes the comparison invalid.
function verifyArchive(frozen, workspace) {
  assert.equal(
    fingerprint([frozen, join(root, 'src')], frozen),
    workspace,
    'Pilot archive or SDK changed'
  );
}

export function freezeBenchmark(dir, workspace) {
  const frozen = join(dir, 'baseline/benchmarks/ai-ui');
  cpSync(directory, frozen, { recursive: true, force: false });
  verifyArchive(frozen, workspace);
}

export function checkBaseline(dir, env) {
  if (!dir) throw new Error('A completed pilot is required');
  const original = readJSON(join(dir, 'report.json'));
  assert.equal(summarize(original.records).missing, 0, 'Pilot incomplete');
  for (const key of [
    'model',
    'effort',
    'cli',
    'node',
    'installed',
    'revision',
    'compiler',
    'lock'
  ]) {
    assert.deepEqual(env[key], original.metadata[key], key + ' changed since the pilot');
  }
  const frozen = join(dir, 'baseline/benchmarks/ai-ui');
  verifyArchive(frozen, original.metadata.workspace);
  for (const file of searchFiles) {
    assert.equal(
      digest(readFileSync(join(directory, file))),
      digest(readFileSync(join(frozen, file))),
      file + ' changed since the pilot'
    );
  }
  for (const slot of schedule(['search'])) {
    const old = readFileSync(join(dir, slot.id, 'prompt.txt'), 'utf8');
    if (slot.group === 'A') assert.equal(old, prompt('search', 'A'));
    else assert.ok(old.startsWith(prompt('search', 'A')), 'Different task prompt');
  }
}

// Keep excluded first answers separate. A diagnostic is only admissible after
// checking the recorded source against the CLI answer from the same slot.
function outcomes(dir, records) {
  return records
    .filter(r => r.task === 'search')
    .map(r => {
      const folder = join(dir, r.id);
      const diagnostic = join(folder, 'excluded-diagnostic.json');
      let result;
      if (r.stage !== 'environment') result = r;
      else if (existsSync(diagnostic)) {
        result = readJSON(diagnostic);
        assert.ok(
          result.excluded === true &&
            result.id === r.id &&
            result.source &&
            ['pass', 'types', 'build', 'workflow', 'format'].includes(result.stage),
          'Mismatched diagnostic'
        );
      }
      if (result?.source) {
        const answer = readJSON(join(folder, 'answer.json'));
        assert.equal(digest(answer.code), result.source, 'Answer changed for ' + r.id);
      }
      return { ...r, firstAnswer: result?.stage ?? null };
    });
}

export function searchStats(rows) {
  const valid = rows.filter(r => r.stage !== 'environment');
  const graded = rows.filter(r => r.firstAnswer != null);
  return {
    attempts: rows.length,
    valid: valid.length,
    pass: valid.filter(r => r.stage === 'pass').length,
    graded: graded.length,
    compiled: graded.filter(r => ['pass', 'workflow'].includes(r.firstAnswer)).length,
    firstPass: graded.filter(r => r.firstAnswer === 'pass').length,
    ...usageStats(rows)
  };
}

export function searchReport(dir, metadata, records) {
  assert.match(metadata.baseline, /^[a-f0-9]{16}$/);
  const old = join(base, metadata.baseline);
  const pilot = readJSON(join(old, 'report.json'));
  assert.equal(summarize(pilot.records).missing, 0, 'Pilot incomplete');
  assert.ok(
    records.every(r => r.task === 'search'),
    'Unexpected follow-up task'
  );
  summarize(records);
  const samples = { pilot: outcomes(old, pilot.records), retest: outcomes(dir, records) };
  const lines = [
    '# Search follow-up',
    '',
    'Baseline ' + metadata.baseline + '. Each group has three slots per run.',
    '',
    '| Run | Group | Attempts | Valid workflow passes | First answers passed on review | Compiled | Mean tokens | Median ms | Shell / MCP calls |',
    '|---|---|---:|---:|---:|---:|---:|---:|---:|'
  ];
  const summary = {};
  const rate = (n, d) => (d ? n + '/' + d : '—');
  for (const [run, rows] of Object.entries(samples)) {
    summary[run] = {};
    for (const group of [...groups, 'All']) {
      const r = searchStats(rows.filter(row => group === 'All' || row.group === group));
      summary[run][group] = r;
      lines.push(
        [
          '',
          run,
          group,
          r.attempts,
          rate(r.pass, r.valid),
          rate(r.firstPass, r.graded),
          rate(r.compiled, r.graded),
          r.meanTokens ?? '—',
          r.medianMs ?? '—',
          r.commands + ' / ' + r.mcp,
          ''
        ]
          .join(' | ')
          .trim()
      );
    }
  }
  lines.push(
    '',
    'Only valid attempts enter the workflow rate. Reviewed first answers and compilations include excluded attempts with verified diagnostics. Missing denominators appear as —.',
    '',
    '## Skill and MCP groups combined (B + C)',
    '',
    '| Run | Token samples / attempts | Total tokens | Without cached input | Median ms | Tool calls |',
    '|---|---:|---:|---:|---:|---:|'
  );
  for (const [run, rows] of Object.entries(samples)) {
    const pooled = searchStats(rows.filter(row => row.group === 'B' || row.group === 'C'));
    summary[run]['B+C'] = pooled;
    lines.push(
      '| ' +
        [
          run,
          rate(pooled.tokenSamples, pooled.attempts),
          pooled.tokens ?? '—',
          pooled.tokensWithoutCache ?? '—',
          pooled.medianMs ?? '—',
          pooled.commands + pooled.mcp
        ].join(' | ') +
        ' |'
    );
  }
  lines.push(
    '',
    'Usage and times include excluded attempts with measurements. Totals and means include cached input once. MCP counts include resource discovery and failed calls. This follow-up does not reopen the expansion gate.',
    ''
  );
  saveJSON(join(dir, 'report.json'), { metadata, summary, samples });
  writeFileSync(join(dir, 'report.md'), lines.join('\n'));
  console.log(lines.join('\n') + 'Reports: ' + dir);
  return summary;
}
