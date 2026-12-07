const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');

function exampleDependencyScope() {
  if (process.env.GITHUB_EVENT_NAME !== 'pull_request') return false;

  const git = (...args) =>
    execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    });
  const { pull_request: pr } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const [base, head, extra] = git('show', '-s', '--format=%P', 'HEAD').trim().split(' ');

  // Classify the same merge tree that the SDK jobs would test.
  if (
    extra ||
    base !== pr?.base.sha ||
    head !== pr?.head.sha ||
    git('rev-parse', 'HEAD').trim() !== process.env.GITHUB_SHA
  ) {
    return false;
  }

  // Include both paths of a rename so that moves out of the SDK run its tests.
  const files = git('diff', '--name-only', '--no-renames', '-z', base, 'HEAD')
    .split('\0')
    .filter(Boolean);
  const supported = ['with-nextjs-pages-and-less', 'with-react-router'];
  if (files.length !== 1) return false;
  const example = supported.find(name => files[0] === `examples/${name}/package-lock.json`);
  if (!example) return false;
  const mode = git('ls-tree', 'HEAD', '--', files[0]).split(' ')[0];
  const baseMode = git('ls-tree', base, '--', files[0]).split(' ')[0];
  return mode === '100644' && baseMode === '100644' ? example : false;
}

let example = false;
try {
  example = exampleDependencyScope();
} catch {
  // Missing history or event data needs the full matrix.
}
console.log('example_dependencies_only=' + Boolean(example));
console.log('example=' + (example || ''));
