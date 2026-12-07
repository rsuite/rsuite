const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdirSync, mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { test } = require('node:test');

const script = path.resolve(__dirname, 'ci-example-dependencies.cjs');

function fixture(context, change, run) {
  const cwd = mkdtempSync(path.join(tmpdir(), 'rsuite-ci-scope-'));
  context.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) =>
    execFileSync('git', args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim();
  const write = (file, text) => {
    mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
    writeFileSync(path.join(cwd, file), text);
  };

  git('init', '-b', 'main');
  git('config', 'user.name', 'RSuite CI test');
  git('config', 'user.email', 'ci-test@example.invalid');
  git('config', 'commit.gpgsign', 'false');
  write('examples/with-react-router/package.json', '{}\n');
  write('examples/with-react-router/package-lock.json', '{"lockfileVersion":2}\n');
  write('examples/with-nextjs-pages-and-less/package-lock.json', '{"lockfileVersion":2}\n');
  write('src/index.ts', 'export {};\n');
  write('package-lock.json', '{}\n');
  git('add', '.');
  git('commit', '-m', 'Initial tree');
  git('switch', '-c', 'candidate');
  change(git, write);
  git('add', '.');
  git('commit', '--allow-empty', '-m', 'Candidate changes');
  git('switch', 'main');
  git('merge', '--no-ff', '-m', 'Synthetic PR merge', 'candidate');

  const pr = {
    base: { sha: git('rev-parse', 'HEAD^1') },
    head: { sha: git('rev-parse', 'HEAD^2') }
  };
  const event = path.join(cwd, 'event.json');
  const classify = ({
    pullRequest = pr,
    type = 'pull_request',
    checkout = cwd,
    sha = git('rev-parse', 'HEAD')
  } = {}) => {
    writeFileSync(event, JSON.stringify({ pull_request: pullRequest }));
    return execFileSync(process.execPath, [script], {
      cwd: checkout,
      encoding: 'utf8',
      env: {
        ...process.env,
        GITHUB_EVENT_NAME: type,
        GITHUB_EVENT_PATH: event,
        GITHUB_SHA: sha
      }
    }).trimEnd();
  };
  run(classify, pr, cwd);
}

const changeLock = example => (_git, write) => {
  write(`examples/${example}/package-lock.json`, '{"lockfileVersion":3}\n');
};
const changeDependencies = changeLock('with-react-router');
const fullLane = 'example_dependencies_only=false\nexample=';
const shortLane = example => `example_dependencies_only=true\nexample=${example}`;

for (const example of ['with-react-router', 'with-nextjs-pages-and-less']) {
  test(`the scoped output identifies the changed ${example} npm lockfile`, context => {
    fixture(context, changeLock(example), classify => assert.equal(classify(), shortLane(example)));
  });
}

test('source changes keep the full matrix, including names with a newline', context => {
  fixture(
    context,
    (git, write) => {
      changeDependencies(git, write);
      write('src/mixed\npackage.json', '{}\n');
    },
    classify => assert.equal(classify(), fullLane)
  );
});

test('root dependencies and non-dependency example files each keep the full matrix', context => {
  fixture(
    context,
    (_git, write) => write('package-lock.json', '{"changed":true}\n'),
    classify => assert.equal(classify(), fullLane)
  );
  fixture(
    context,
    (_git, write) => write('examples/demo/index.ts', 'export {};\n'),
    classify => assert.equal(classify(), fullLane)
  );
  fixture(
    context,
    (_git, write) => write('examples/with-react-router/package.json\n', '{}\n'),
    classify => assert.equal(classify(), fullLane)
  );
});

test('moving a source file into an allowed path keeps the full matrix', context => {
  fixture(
    context,
    git => {
      git('rm', 'examples/with-react-router/package-lock.json');
      git('mv', 'src/index.ts', 'examples/with-react-router/package-lock.json');
    },
    classify => assert.equal(classify(), fullLane)
  );
});

test('an empty merge diff keeps the full matrix', context => {
  fixture(
    context,
    () => {},
    classify => assert.equal(classify(), fullLane)
  );
});

test('pushes and stale or incomplete merge metadata keep the full matrix', context => {
  fixture(context, changeDependencies, (classify, pr) => {
    for (const options of [
      { type: 'push' },
      { sha: pr.head.sha },
      { pullRequest: {} },
      { pullRequest: { ...pr, base: pr.head } },
      { pullRequest: { ...pr, head: pr.base } }
    ]) {
      assert.equal(classify(options), fullLane);
    }
  });
});

test('a two-commit sparse checkout can classify the merge tree', context => {
  fixture(context, changeDependencies, (classify, _pr, source) => {
    const dir = mkdtempSync(path.join(tmpdir(), 'rsuite-ci-sparse-'));
    context.after(() => rmSync(dir, { recursive: true, force: true }));
    const options = { stdio: ['ignore', 'pipe', 'ignore'] };
    execFileSync('git', ['clone', '--depth', '2', pathToFileURL(source).href, dir], options);
    execFileSync(
      'git',
      ['-C', dir, 'sparse-checkout', 'set', '--no-cone', '/never-checked-out'],
      options
    );
    assert.equal(classify({ checkout: dir }), shortLane('with-react-router'));
  });
});

test('ordinary manifest changes and unsupported example locks use the full matrix', context => {
  for (const [path, value] of [
    ['examples/with-react-router/package.json', '{"scripts":{"build":"echo build"}}'],
    ['examples/with-react-router/package.json', '{"packageManager":"npm@11.0.0"}'],
    ['examples/with-umi/package-lock.json', '{}']
  ]) {
    fixture(context, (_git, write) => write(path, value), classify =>
      assert.equal(classify(), fullLane)
    );
  }
});
