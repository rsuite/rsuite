import { parseArgs } from 'node:util';
import { pilot, tasks, variants } from './tasks.mjs';
import { schedule, groups, fixedStudies } from './report.mjs';
import { verify, run, currentReport } from './experiment.mjs';
import { preview } from './preview.mjs';
import { snapshot } from './snapshot.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    task: { type: 'string' },
    group: { type: 'string' },
    repeat: { type: 'string' },
    suite: { type: 'string' },
    preview: { type: 'boolean' },
    'dry-run': { type: 'boolean' },
    id: { type: 'string' },
    help: { type: 'boolean' }
  }
});
async function main() {
  const [action] = positionals;
  if (values.help || !action) {
    console.log(
      'bench:ai verify [--task NAME | --suite pilot|transfer|compact|recipes|discovery|lookup] [--preview]\nbench:ai run --suite pilot|transfer|compact|recipes|discovery|lookup [--dry-run]\nbench:ai run --task NAME [--group A|B|C] [--repeat 1..3] [--dry-run]\nbench:ai retest-search [--dry-run]\nbench:ai report [--id ID]\nPilot: ' +
        pilot.join(', ') +
        Object.entries(fixedStudies)
          .map(([name, suite]) => '\n' + name + ' (fixed suite): ' + suite.names.join(', '))
          .join('')
    );
    return;
  }
  const options = {
    verify: ['task', 'suite', 'preview'],
    run: ['task', 'suite', 'group', 'repeat', 'dry-run'],
    'retest-search': ['dry-run'],
    report: ['id']
  };
  if (
    positionals.length !== 1 ||
    !Object.hasOwn(options, action) ||
    Object.keys(values).some(key => !options[action].includes(key))
  )
    throw new Error('Invalid command or options. Use --help.');
  const fixed = Object.hasOwn(fixedStudies, values.suite) && fixedStudies[values.suite];
  if (values.suite !== undefined && values.suite !== 'pilot' && !fixed)
    throw new Error('Expansion requires a completed pilot review');
  if (fixed && (values.group !== undefined || values.repeat !== undefined))
    throw new Error('This suite uses a fixed schedule');
  const allowed = action === 'verify' ? Object.keys(tasks) : pilot;
  if (values.task !== undefined && (!allowed.includes(values.task) || values.suite))
    throw new Error('Invalid task or conflicting suite');
  const retest = action === 'retest-search';
  const suite = fixed ? fixed.names : values.suite ? pilot : allowed;
  const names = retest ? ['search'] : values.task ? [values.task] : suite;
  if (action === 'report') return currentReport(values.id);
  if (action === 'verify') return values.preview ? preview(names) : verify(names);
  if (!retest && !values.task && !values.suite)
    throw new Error('Select a task or suite before generating');
  const slots = fixed
    ? fixed.schedule()
    : schedule(
        names,
        values.group === undefined ? groups : [values.group],
        Number(values.repeat ?? 3)
      );
  if (values['dry-run']) {
    const { missingHooks } = snapshot();
    console.log(
      JSON.stringify(
        {
          calls: slots.length,
          slots: slots.map(s => s.id),
          controls: names.map(name => variants(name).filter(v => v.expected).length),
          missingHooks
        },
        null,
        2
      )
    );
    return;
  }
  await run(slots, retest ? 'search-retest' : values.suite);
}
main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
