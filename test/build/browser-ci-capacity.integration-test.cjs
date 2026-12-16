const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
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
    assert.deepEqual(job.strategy.matrix.include, [
      { suite: 'components', shard: 1, shards: 2 },
      { suite: 'components', shard: 2, shards: 2 },
      ...(engine === 'firefox'
        ? [
            { suite: 'profile', shard: 1, shards: 2 },
            { suite: 'profile', shard: 2, shards: 2 }
          ]
        : []),
      { suite: 'native', shard: 1, shards: 4 },
      { suite: 'native', shard: 2, shards: 4 },
      { suite: 'native', shard: 3, shards: 4 },
      { suite: 'native', shard: 4, shards: 4 }
    ]);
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
  for (const [id, commands] of [
    [
      'public-types',
      [
        'npm ci --legacy-peer-deps',
        'npm ci --prefix test/public-declarations --legacy-peer-deps --ignore-scripts',
        'npm run build:ts && npm run build:types',
        'npm run test:public-types'
      ]
    ],
    [
      'public-runtime',
      [
        'npm ci --legacy-peer-deps',
        'npm ci --prefix test/public-runtime --legacy-peer-deps --ignore-scripts',
        'node scripts/install-browser-ci.cjs chromium\nnode scripts/install-browser-ci.cjs firefox\n',
        'npm run build:ts && npm run build:types && npm run dist',
        'npm run test:public-runtime',
        'npm run test:public-umd'
      ]
    ]
  ]) {
    const job = jobs[id];
    assert.equal(job['timeout-minutes'], 10);
    assert.equal(job['runs-on'], 'ubuntu-24.04');
    assert.equal(
      job.steps.find(step => step.uses === 'actions/setup-node@v4').with['node-version'],
      '22'
    );
    assert.deepEqual(
      job.steps.filter(step => step.run).map(step => step.run),
      commands
    );
    for (const command of commands) {
      const matches = job.steps.filter(step => step.run === command);
      assert.equal(matches.length, 1, command);
      assert.equal(matches[0].if, undefined, command);
    }
    assert(!job['continue-on-error']);
    assert(job.steps.every(step => !step['continue-on-error']));
    const artifact = job.steps.find(step => step.uses === 'actions/upload-artifact@v4');
    assert.equal(artifact.if, 'always()');
    assert.equal(
      artifact.with.name,
      id === 'public-types' ? 'public-declaration-consumers' : 'public-runtime-consumers'
    );
    assert.equal(
      artifact.with.path,
      id === 'public-types' ? 'test/public-declarations/results' : 'test/public-runtime/results'
    );
  }
  const gate = jobs['public-declarations'];
  assert.equal(gate.name, 'Public declarations');
  assert.deepEqual(gate.needs, ['public-types', 'public-runtime']);
  assert.equal(gate.if, 'always()');
  assert.equal(gate['timeout-minutes'], 10);
  assert.deepEqual(gate.steps[0].env, {
    DECLARATION_RESULT: '${{ needs.public-types.result }}',
    RUNTIME_RESULT: '${{ needs.public-runtime.result }}'
  });
  assert(!gate['continue-on-error']);
  assert(gate.steps.every(step => !step['continue-on-error']));
  const needsSdk =
    "(needs.example-dependency-scope.result != 'success' || needs.example-dependency-scope.outputs.example_dependencies_only != 'true')";
  const scope = jobs['example-dependency-scope'];
  assert.equal(scope.if, "github.event_name == 'pull_request'");
  assert.equal(scope.steps[0].with['fetch-depth'], 2);
  assert.match(scope.steps[1].run, /git show HEAD\^1:scripts\/ci-example-dependencies\.cjs/);
  assert.match(scope.steps[1].run, /example_dependencies_only=false/);
  const example = jobs['example-lock-check'];
  assert.equal(example.needs, 'example-dependency-scope');
  assert.match(example.steps.at(-1).run, /npm ci[\s\S]*npm run build/);
  const lane = jobs['ci-lane-result'];
  assert.equal(lane.if, 'always()');
  assert.equal(lane.needs.length, 10);
  assert(lane.needs.includes('public-declarations'));
  assert(lane.needs.includes('example-lock-check'));
  const browserIds = [];
  for (const engine of ['chromium', 'firefox']) {
    for (const react of ['react18', 'react19', 'react19-3']) {
      const id = `${engine}-${react}`;
      browserIds.push(id);
      const job = jobs[id];
      assert.equal(job.needs, 'example-dependency-scope');
      assert.equal(job.if, '${{ !cancelled() && ' + needsSdk + ' }}');
    }
  }

  // A push intentionally skips scope detection, not coverage. Require every
  // browser result explicitly, including skipped and cancelled shards.
  assert.deepEqual(jobs.coverage.needs, browserIds);
  assert.equal(
    jobs.coverage.if?.replace(/\s+/g, ' '),
    '${{ !cancelled() && ' +
      browserIds.map(id => `needs.${id}.result == 'success'`).join(' && ') +
      ' }}'
  );

  const summaries = Object.values(jobs).filter(job =>
    /^Test \((chromium|firefox), React/.test(job.name)
  );
  assert.equal(summaries.length, 6);
  for (const summary of summaries) {
    assert.equal(summary.if, '${{ always() && ' + needsSdk + ' }}');
    assert(summary.needs.includes('example-dependency-scope'));
    assert(summary.needs.includes('coverage'));
    assert.equal(
      summary.steps[0].run,
      'test "$SHARD_RESULT" = success && test "$COVERAGE_RESULT" = success'
    );
  }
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
    ['lost profile shard', job => job.strategy.matrix.include.splice(2, 1)],
    [
      'duplicate profile shard',
      job => {
        job.strategy.matrix.include[3].shard = 1;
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

test('the required public check rejects failed, cancelled, skipped and absent results', () => {
  const command = workflows.main.jobs['public-declarations'].steps[0].run;
  const outcomes = ['success', 'failure', 'cancelled', 'skipped', '', null];
  for (const declaration of outcomes) {
    for (const runtime of outcomes) {
      const environment = { ...process.env };
      delete environment.DECLARATION_RESULT;
      delete environment.RUNTIME_RESULT;
      if (declaration !== null) environment.DECLARATION_RESULT = declaration;
      if (runtime !== null) environment.RUNTIME_RESULT = runtime;
      const result = spawnSync('sh', ['-c', command], {
        env: environment,
        encoding: 'utf8'
      });
      assert.equal(result.status === 0, declaration === 'success' && runtime === 'success');
    }
  }
});

test('workflow guards reject lost shards, skipped consumers and missing UMD checks', () => {
  for (const mutate of [
    value => value.firefox.jobs.test.strategy.matrix.include.pop(),
    value => delete value.main.jobs.coverage.if,
    value => value.main.jobs.coverage.needs.pop(),
    value => {
      value.main.jobs.coverage.if = value.main.jobs.coverage.if?.replace(
        "needs.firefox-react19-3.result == 'success'",
        "needs.firefox-react19-3.result != 'failure'"
      );
    },
    value => {
      value.chromium.jobs.test.strategy['fail-fast'] = true;
    },
    value => {
      value.main.jobs['public-types'].steps.find(
        step => step.run === 'npm run test:public-types'
      ).if = 'false';
    },
    value => {
      value.main.jobs['public-runtime'].steps = value.main.jobs['public-runtime'].steps.filter(
        step => step.run !== 'npm run test:public-umd'
      );
    },
    value => {
      value.main.jobs['public-declarations'].needs.pop();
    },
    value => {
      value.main.jobs['public-runtime'].steps.find(
        step => step.name === 'Install UMD consumer browsers'
      ).run = 'node scripts/install-browser-ci.cjs chromium';
    },
    value => {
      value.main.jobs['public-runtime'].steps.find(
        step => step.uses === 'actions/upload-artifact@v4'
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
  const browsers = result => Array(6).fill(result).join(' ');
  const normal = {
    EVENT: 'pull_request',
    SCOPE: 'success',
    SHORT: 'false',
    EXAMPLE_RESULT: 'skipped',
    LINT: 'success',
    PUBLIC: 'success',
    BROWSER: browsers('success')
  };
  const example = { SHORT: 'true', EXAMPLE_RESULT: 'success', BROWSER: browsers('skipped') };
  for (const [overrides, expected] of [
    [{}, 0],
    [{ EVENT: 'push', SCOPE: 'skipped', SHORT: '' }, 0],
    [example, 0],
    [{ ...example, EXAMPLE_RESULT: 'skipped' }, 1],
    [{ ...example, EXAMPLE_RESULT: 'failure' }, 1],
    [{ ...example, EXAMPLE_RESULT: 'cancelled' }, 1],
    [{ ...example, BROWSER: browsers('success') }, 1],
    [{ BROWSER: browsers('skipped') }, 1],
    [{ BROWSER: 'success success success success success' }, 1],
    [{ BROWSER: 'success success success success success cancelled' }, 1],
    [{ SCOPE: 'failure' }, 1],
    [{ SHORT: '' }, 1],
    [{ LINT: 'failure' }, 1],
    [{ PUBLIC: 'skipped' }, 1]
  ]) {
    const run = spawnSync('bash', ['-eo', 'pipefail', '-c', step.run], {
      env: { ...normal, ...overrides },
      encoding: 'utf8'
    });
    assert.equal(run.status, expected, JSON.stringify(overrides));
  }
});
