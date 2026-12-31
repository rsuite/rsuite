const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tmpdir } = require('node:os');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');
const yaml = require('js-yaml');

const root = path.resolve(__dirname, '../..');
const read = name => yaml.load(fs.readFileSync(path.join(root, '.github/workflows', name), 'utf8'));
const workflows = {
  main: read('nodejs-ci.yml'),
  chromium: read('chromium-tests.yml'),
  firefox: read('firefox-tests.yml')
};
const scripts = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).scripts;

function verify(workflows) {
  assert.equal(scripts['test:ci'], 'cross-env RUN_ENV=ci vitest --run --coverage');
  assert.equal(scripts['test:ci:firefox-process'], 'node test/browser/firefox-process/run.mjs');
  assert.equal(
    workflows.main.jobs.lint.steps.find(
      step => step.name === 'Check browser and public consumer CI coverage'
    ).run,
    'node --test test/build/browser-ci-capacity.integration-test.cjs test/build/firefox-process.integration-test.mjs'
  );
  for (const engine of ['chromium', 'firefox']) {
    const job = workflows[engine].jobs.test;
    assert.equal(job['timeout-minutes'], 30);
    assert.equal(job['runs-on'], 'ubuntu-24.04');
    assert.equal(job.strategy['fail-fast'], false);
    const components = [
      { suite: 'components', shard: 1, shards: 2 },
      { suite: 'components', shard: 2, shards: 2 }
    ];
    const nativeShards = [1, 2, 3, 4].map(shard => ({ suite: 'native', shard, shards: 4 }));
    assert.deepEqual(
      job.strategy.matrix,
      engine === 'firefox'
        ? {
            suite: `\${{ fromJSON(inputs.profile && '["components","profile"]' || '["components"]') }}`,
            shard: [1, 2],
            shards: [2],
            include: nativeShards
          }
        : { include: [...components, ...nativeShards] }
    );
    const install = job.steps.find(step => step.name === 'Install dependencies');
    assert.equal(install.run, 'npm ci --legacy-peer-deps --no-audit --no-fund');
    const runtime = job.steps.findIndex(step => step.name === 'Verify installed React runtime');
    const browser = job.steps.findIndex(
      step => step.run === 'node scripts/install-browser-ci.cjs ' + engine
    );
    assert(runtime > job.steps.indexOf(install) && browser > runtime);
    const component = job.steps.find(step => step.id === 'component-tests');
    assert.equal(component.if, "matrix.suite == 'components'");
    assert.equal(
      component.run,
      engine === 'firefox'
        ? 'npm run test:ci:firefox-process -- --shard=${{ matrix.shard }}/${{ matrix.shards }}'
        : 'npm run test:ci -- --browser.headless --shard=${{ matrix.shard }}/${{ matrix.shards }}'
    );
    const native = job.steps.find(step => step.name === 'Run native browser control tests');
    assert.equal(native.if, "matrix.suite == 'native'");
    assert.equal(
      native.run,
      'npm run test:browser-controls -- --shard=${{ matrix.shard }}/${{ matrix.shards }}'
    );
    const coverage = job.steps.find(step => step.name === 'Retain browser coverage');
    assert.equal(coverage.if, "matrix.suite == 'components'");
    assert.equal(
      coverage.with.name,
      `browser-coverage-${engine}-\${{ inputs.react-version }}-\${{ matrix.shard }}`
    );
    assert(!job['continue-on-error']);
    assert(job.steps.every(step => !step['continue-on-error']));
    if (engine === 'firefox') {
      const processArtifact = job.steps.find(
        step => step.name === 'Retain ordinary Firefox process diagnostics'
      );
      assert.equal(
        processArtifact.if,
        "${{ !cancelled() && matrix.suite == 'components' && steps.component-tests.outcome != 'skipped' }}"
      );
      assert.equal(
        processArtifact.with.name,
        'ordinary-firefox-process-${{ inputs.react-version }}-${{ matrix.shard }}-attempt-${{ github.run_attempt }}'
      );
      assert.equal(processArtifact.with.path, 'artifacts/firefox-process/**');
      assert.equal(processArtifact.with['if-no-files-found'], 'error');
      assert.equal(
        job.name,
        "${{ matrix.suite == 'native' && 'Firefox native' || matrix.suite == 'profile' && 'Firefox profile' || 'Firefox' }} shard (${{ matrix.shard }}/${{ matrix.shards }})"
      );
      const profile = job.steps.find(step => step.id === 'profiled-components');
      assert.equal(profile.if, "matrix.suite == 'profile'");
      assert.equal(
        profile.run,
        'npm run test:firefox-profile -- --coverage --shard=${{ matrix.shard }}/${{ matrix.shards }}'
      );
      assert.equal(profile.env.RUN_ENV, 'ci');
      assert.equal(profile.env.BROWSER, 'firefox');
      const artifact = job.steps.find(
        step => step.name === 'Retain component native Firefox failure profiles'
      );
      assert.equal(
        artifact.if,
        "${{ !cancelled() && matrix.suite == 'profile' && steps.profiled-components.outcome != 'skipped' }}"
      );
      assert.equal(
        artifact.with.name,
        'component-native-profile-firefox-${{ inputs.react-version }}-${{ matrix.shard }}-attempt-${{ github.run_attempt }}'
      );
      assert.equal(
        artifact.with.path,
        'artifacts/firefox-profile/**\n!artifacts/firefox-profile/**/cache/**\nsrc/**/__screenshots__/**/*.png\n'
      );
      assert.equal(artifact.with['if-no-files-found'], 'error');
    }
  }

  const jobs = workflows.main.jobs;
  const consumer = jobs['public-declarations'];
  assert.equal(consumer.name, 'Public declarations');
  assert.equal(consumer['timeout-minutes'], 20);
  assert.equal(consumer['runs-on'], 'ubuntu-24.04');
  assert.equal(
    consumer.steps.find(step => step.uses === 'actions/setup-node@v4').with['node-version'],
    '22'
  );
  const commands = consumer.steps.filter(step => step.run);
  assert.deepEqual(
    commands.map(step => step.run),
    [
      'npm ci --legacy-peer-deps',
      'npm ci --prefix test/public-declarations --legacy-peer-deps --ignore-scripts',
      'npm ci --prefix test/public-runtime --legacy-peer-deps --ignore-scripts',
      'npm run build',
      'npm run test:public-types',
      'node scripts/install-browser-ci.cjs chromium\nnode scripts/install-browser-ci.cjs firefox\n',
      'npm run test:public-runtime',
      'npm run test:public-umd'
    ]
  );
  assert(commands.every(step => step.if === undefined));
  assert(!consumer['continue-on-error']);
  assert(consumer.steps.every(step => !step['continue-on-error']));
  for (const [name, directory] of [
    ['public-declaration-consumers', 'test/public-declarations/results'],
    ['public-runtime-consumers', 'test/public-runtime/results']
  ]) {
    const artifact = consumer.steps.find(step => step.with?.name === name);
    assert.equal(artifact.uses, 'actions/upload-artifact@v4');
    assert.equal(artifact.if, 'always()');
    assert.equal(artifact.with.path, directory);
  }

  const plan = jobs.plan;
  assert.equal(plan.if, undefined);
  assert.equal(plan.steps[0].with['fetch-depth'], 2);
  for (const step of plan.steps.slice(0, 2))
    assert.equal(step.if, "github.event_name == 'pull_request'");
  assert.match(plan.steps[1].run, /git show HEAD\^1:scripts\/ci-example-dependencies\.cjs/);
  assert.match(plan.steps[1].run, /example_dependencies_only=false/);
  assert.equal(plan.outputs.mode, '${{ steps.browsers.outputs.mode }}');
  assert.equal(plan.outputs.runtimes, '${{ steps.browsers.outputs.runtimes }}');
  const example = jobs['example-lock-check'];
  assert.equal(example.needs, 'plan');
  assert.equal(example.if, "needs.plan.outputs.mode == 'example'");
  assert.match(example.steps.at(-1).run, /npm ci[\s\S]*npm run build/);

  for (const engine of ['chromium', 'firefox']) {
    const job = jobs[engine];
    assert.equal(job.needs, 'plan');
    assert.equal(job.if, "needs.plan.outputs.mode != 'example'");
    assert.equal(job.uses, './.github/workflows/' + engine + '-tests.yml');
    assert.equal(job.with['react-version'], '${{ matrix.version }}');
    assert.equal(job.with['react-runtime'], '${{ matrix.runtime }}');
    assert.deepEqual(job.strategy, {
      'fail-fast': false,
      matrix: { include: '${{ fromJSON(needs.plan.outputs.runtimes) }}' }
    });
  }
  assert.equal(jobs.firefox.with.profile, "${{ needs.plan.outputs.mode == 'full' }}");
  assert.equal(
    workflows.firefox.jobs.test.steps.find(step => step.id === 'profile-controls').if,
    "inputs.profile && matrix.suite == 'native' && matrix.shard == 1"
  );
  assert.equal(
    jobs.lint.steps.find(step => step.name === 'Test build scripts').run,
    'node --test scripts/*.node-test.cjs test/build/codecov-upload.integration-test.cjs'
  );
  const coverage = jobs.coverage;
  assert.deepEqual(coverage.needs, ['plan', 'chromium', 'firefox']);
  assert.equal(
    coverage.if?.replace(/\s+/g, ' '),
    "${{ !cancelled() && needs.plan.result == 'success' && needs.chromium.result == 'success' && needs.firefox.result == 'success' }}"
  );
  assert.deepEqual(coverage.strategy.matrix.kind, ['chromium', 'firefox', 'ssr']);
  const reports = coverage.steps.find(step => step.id === 'coverage');
  assert.equal(reports.env.COVERAGE_MODE, '${{ needs.plan.outputs.mode }}');
  assert.match(reports.run, /verify-ssr-coverage-ci\.cjs coverage-reports "\$COVERAGE_MODE"/);
  assert.match(
    reports.run,
    /verify-browser-coverage-ci\.cjs coverage-reports "\$COVERAGE_KIND" "\$COVERAGE_MODE"/
  );
  const lane = jobs['ci-lane-result'];
  assert.equal(lane.if, '${{ !cancelled() }}');
  assert.deepEqual(lane.needs, [
    'plan',
    'example-lock-check',
    'lint',
    'public-declarations',
    'chromium',
    'firefox',
    'coverage'
  ]);
  assert.deepEqual(lane.steps[0].env, {
    PLAN: '${{ needs.plan.result }}',
    MODE: '${{ needs.plan.outputs.mode }}',
    EXAMPLE_RESULT: '${{ needs.example-lock-check.result }}',
    LINT: '${{ needs.lint.result }}',
    PUBLIC: '${{ needs.public-declarations.result }}',
    CHROMIUM: '${{ needs.chromium.result }}',
    FIREFOX: '${{ needs.firefox.result }}',
    COVERAGE: '${{ needs.coverage.result }}'
  });
}

test('CI partitions retain component coverage, native files and both public consumers', () => {
  verify(workflows);
});

test('the ordinary process controls remain required in hosted CI', () => {
  const altered = structuredClone(workflows);
  altered.main.jobs.lint.steps.find(
    step => step.name === 'Check browser and public consumer CI coverage'
  ).run = 'node --test test/build/browser-ci-capacity.integration-test.cjs';
  assert.throws(() => verify(altered));
});

test('profile guards retain both independent shards, first-failure artifacts and coverage isolation', () => {
  verify(workflows);
  for (const [name, mutate] of [
    [
      'ordinary failure loses process observations',
      job => {
        job.steps.find(step => step.id === 'component-tests').run =
          'npm run test:ci -- --browser.headless --shard=${{ matrix.shard }}/${{ matrix.shards }}';
      }
    ],
    [
      'ordinary process export skips failures',
      job => {
        job.steps.find(step => step.name === 'Retain ordinary Firefox process diagnostics').if =
          'success()';
      }
    ],
    [
      'ordinary process artifact collides with independent profiles',
      job => {
        job.steps.find(
          step => step.name === 'Retain ordinary Firefox process diagnostics'
        ).with.name =
          'component-native-profile-firefox-${{ inputs.react-version }}-${{ matrix.shard }}-attempt-${{ github.run_attempt }}';
      }
    ],
    [
      'ordinary diagnostics silently absent',
      job => {
        job.steps.find(step => step.name === 'Retain ordinary Firefox process diagnostics').with[
          'if-no-files-found'
        ] = 'ignore';
      }
    ],
    [
      'lost profile shard',
      job => {
        job.strategy.matrix.shard.pop();
      }
    ],
    [
      'duplicate profile shard',
      job => {
        job.strategy.matrix.shard[1] = 1;
      }
    ],
    [
      'skipped profile tests',
      job => {
        job.steps.find(step => step.id === 'profiled-components').if = 'false';
      }
    ],
    [
      'profile without CI environment',
      job => {
        delete job.steps.find(step => step.id === 'profiled-components').env.RUN_ENV;
      }
    ],
    [
      'ignored profile failure',
      job => {
        job.steps.find(step => step.id === 'profiled-components')['continue-on-error'] = true;
      }
    ],
    [
      'failure export skipped',
      job => {
        job.steps.find(
          step => step.name === 'Retain component native Firefox failure profiles'
        ).if = "matrix.suite == 'profile'";
      }
    ],
    [
      'profile coverage uploaded twice',
      job => {
        job.steps.find(step => step.name === 'Retain browser coverage').if =
          "matrix.suite != 'native'";
      }
    ],
    [
      'profile artifact collides with coverage',
      job => {
        job.steps.find(
          step => step.name === 'Retain component native Firefox failure profiles'
        ).with.name = 'browser-coverage-firefox-${{ inputs.react-version }}-${{ matrix.shard }}';
      }
    ]
  ]) {
    const altered = structuredClone(workflows);
    mutate(altered.firefox.jobs.test);
    assert.throws(() => verify(altered), name);
  }
});

test('PRs and pushes select 12 shards, scheduled and manual checks select all 42', t => {
  const step = workflows.main.jobs.plan.steps.find(step => step.id === 'browsers');
  const folder = fs.mkdtempSync(path.join(tmpdir(), 'rsuite-plan-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const latest = { version: 'React19.3', runtime: '19.3.0' };
  const full = [
    { version: 'React18', runtime: '18.2.0' },
    { version: 'React19', runtime: '19.0.0' },
    latest
  ];
  for (const [event, example, mode, expected] of [
    ['pull_request', 'true', 'example', []],
    ['pull_request', 'false', 'regular', [latest]],
    ['push', '', 'regular', [latest]],
    ['workflow_dispatch', '', 'full', full],
    ['schedule', '', 'full', full],
    ['pull_request', ''],
    ['push', 'true'],
    ['schedule', 'true'],
    ['unknown', '']
  ]) {
    const file = path.join(folder, event + '-' + example);
    const run = spawnSync('bash', ['-eo', 'pipefail', '-c', step.run], {
      env: { GITHUB_EVENT_NAME: event, EXAMPLE_ONLY: example, GITHUB_OUTPUT: file },
      encoding: 'utf8'
    });
    assert.equal(run.status, mode ? 0 : 1, event);
    if (!mode) continue;
    const lines = fs.readFileSync(file, 'utf8').trim().split('\n');
    assert.equal(lines[0], 'mode=' + mode);
    if (mode === 'example') {
      assert.equal(lines.length, 1);
      continue;
    }
    assert.match(lines[1], /^runtimes=/);
    assert.deepEqual(JSON.parse(lines[1].slice('runtimes='.length)), expected);
  }
});

test('workflow guards reject lost shards, skipped consumers and missing UMD checks', () => {
  for (const mutate of [
    value => value.firefox.jobs.test.strategy.matrix.include.pop(),
    value => delete value.main.jobs.coverage.if,
    value => value.main.jobs.coverage.needs.pop(),
    value => {
      value.main.jobs.coverage.if = value.main.jobs.coverage.if?.replace(
        "needs.firefox.result == 'success'",
        "needs.firefox.result != 'failure'"
      );
    },
    value => {
      value.chromium.jobs.test.strategy['fail-fast'] = true;
    },
    value => {
      value.main.jobs['public-declarations'].steps.find(
        step => step.run === 'npm run test:public-types'
      ).if = 'false';
    },
    value => {
      value.main.jobs['public-declarations'].steps = value.main.jobs[
        'public-declarations'
      ].steps.filter(step => step.run !== 'npm run test:public-umd');
    },
    value => {
      value.main.jobs['ci-lane-result'].needs.pop();
    },
    value => {
      value.main.jobs['ci-lane-result'].if = 'always()';
    },
    value => {
      value.main.jobs['public-declarations'].steps.find(
        step => step.name === 'Install UMD consumer browsers'
      ).run = 'node scripts/install-browser-ci.cjs chromium';
    },
    value => {
      value.main.jobs['public-declarations'].steps.find(
        step => step.with?.name === 'public-runtime-consumers'
      ).with.name = 'public-declaration-consumers';
    }
  ]) {
    const altered = structuredClone(workflows);
    mutate(altered);
    assert.throws(() => verify(altered));
  }
});

test('lane summary fails if selected validation is missing, skipped or unsuccessful', () => {
  const step = workflows.main.jobs['ci-lane-result'].steps[0];
  const normal = {
    GITHUB_EVENT_NAME: 'pull_request',
    PLAN: 'success',
    MODE: 'regular',
    EXAMPLE_RESULT: 'skipped',
    LINT: 'success',
    PUBLIC: 'success',
    CHROMIUM: 'success',
    FIREFOX: 'success',
    COVERAGE: 'success'
  };
  const example = {
    ...normal,
    MODE: 'example',
    EXAMPLE_RESULT: 'success',
    CHROMIUM: 'skipped',
    FIREFOX: 'skipped',
    COVERAGE: 'skipped'
  };
  function check(env, status) {
    const run = spawnSync('bash', ['-eo', 'pipefail', '-c', step.run], { env, encoding: 'utf8' });
    assert.equal(run.status, status, JSON.stringify(env));
  }
  for (const env of [
    normal,
    example,
    { ...normal, GITHUB_EVENT_NAME: 'push' },
    { ...normal, GITHUB_EVENT_NAME: 'schedule', MODE: 'full' },
    { ...normal, GITHUB_EVENT_NAME: 'workflow_dispatch', MODE: 'full' }
  ]) {
    check(env, 0);
    for (const key of [
      'PLAN',
      'LINT',
      'PUBLIC',
      'CHROMIUM',
      'FIREFOX',
      'COVERAGE',
      'EXAMPLE_RESULT'
    ]) {
      for (const value of ['failure', 'skipped', 'cancelled', 'success', '']) {
        if (value !== env[key]) check({ ...env, [key]: value }, 1);
      }
    }
  }
  check({ ...normal, MODE: '' }, 1);
  check({ ...normal, GITHUB_EVENT_NAME: 'schedule' }, 1);
  check({ ...example, GITHUB_EVENT_NAME: 'push' }, 1);
});

test('source changes run the relevant workflows and leave unrelated benchmarks idle', () => {
  const names = [
    'nodejs-ci',
    'picker-assets',
    'table-benchmarks',
    'storybook',
    'ai-ui',
    'size-limit'
  ];
  const configs = names.map(name => read(name + '.yml'));
  for (const [i, config] of configs.entries()) {
    const trigger = config.on.pull_request;
    assert.deepEqual(trigger.branches, ['main', 'next']);
    assert.match(config.concurrency.group, /github\.ref/);
    if (names[i] === 'size-limit') {
      assert.equal(config.concurrency['cancel-in-progress'], true);
      continue;
    }
    assert.equal(
      config.concurrency['cancel-in-progress'],
      "${{ github.event_name == 'push' || github.event_name == 'pull_request' }}"
    );
    assert.deepEqual(config.on.push, trigger);
    assert(Object.hasOwn(config.on, 'workflow_dispatch'));
    assert.equal(config.on.schedule.length, 1);
    assert.match(config.concurrency.group, /github\.event_name/);
  }

  // Ordered allow/deny patterns for representative paths, including mixed PRs.
  function selected(...files) {
    return names.filter((name, i) => {
      const trigger = configs[i].on.pull_request;
      return files.some(file => {
        const matches = glob => path.posix.matchesGlob(file, glob);
        if (trigger['paths-ignore']) return !trigger['paths-ignore'].some(matches);
        return trigger.paths.reduce((selected, glob) => {
          const excluded = glob.startsWith('!');
          return matches(excluded ? glob.slice(1) : glob) ? !excluded : selected;
        }, false);
      });
    });
  }
  assert.deepEqual(selected('README.md', 'docs/pages/components/button/zh-CN/index.md'), []);
  assert.deepEqual(selected('docs/public/react/types/button.json'), ['ai-ui']);
  assert.deepEqual(selected('docs/utils/read-types-file.ts'), ['nodejs-ci']);
  assert.deepEqual(selected('examples/with-react-router/package-lock.json'), ['nodejs-ci']);
  assert.deepEqual(selected('src/SelectPicker/test/SelectPicker.spec.tsx'), ['nodejs-ci']);
  assert.deepEqual(selected('src/Button/stories/Button.stories.tsx'), ['storybook']);
  assert.deepEqual(selected('README.md', 'src/Cascader/Cascader.tsx'), ['nodejs-ci', 'size-limit']);
  assert.deepEqual(selected('src/SelectPicker/SelectPicker.tsx'), [
    'nodejs-ci',
    'picker-assets',
    'storybook',
    'size-limit'
  ]);
  assert.deepEqual(selected('src/Table/Table.tsx'), [
    'nodejs-ci',
    'table-benchmarks',
    'storybook',
    'size-limit'
  ]);
  assert.deepEqual(selected('benchmarks/cross-library-picker/runner/server.mjs'), [
    'picker-assets',
    'table-benchmarks'
  ]);
  assert.deepEqual(selected('src/internals/hooks/useControlled.ts'), names);
  assert.deepEqual(selected('package-lock.json'), names);
  for (const name of names) assert(selected('.github/workflows/' + name + '.yml').includes(name));
});
