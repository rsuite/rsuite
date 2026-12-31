# Choosing a CI run

| Node.js CI | Trigger                                                                                  | Browser coverage                                                                           |
| ---------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Regular    | SDK pushes and pull requests on main and next                                            | React 19.3 on Chromium and Firefox, 12 shards                                              |
| Full       | Run workflow or Saturday at 19:23 UTC on the default branch                              | React 18.2, 19.0 and 19.3 on both browsers, 42 shards including six Firefox profiling runs |
| Example    | A PR changing only the supported React Router or Next.js Pages and Less example lockfile | Install, lint and build the changed example in place of the browser matrix                 |

Each browser runs two component shards and four native interaction shards per React version. Chromium also runs SSR hydration. React 19.3 exercises Activity in regular runs. Lint and the React 18 and 19 public package checks run in all three modes. The type, SSR and UMD consumers share one package build.

**Verify selected CI lane** checks the expected results, including coverage delivery on regular and full runs. Each coverage upload requires the exact artifacts for the selected runtimes. A missing or unexpected report fails validation.

For an extra compatibility check, open **Actions → Node.js CI → Run workflow** and select the branch. The weekly run covers the default branch. Run it manually on other branches when changing React support, the test harness or browser dependencies.

## Which changes trigger extra work?

- Storybook covers stories, configuration, smoke-tested components and shared dependencies.
- Picker and Table benchmarks cover their adapters, relevant component sources, shared styles and build inputs.
- AI UI covers the benchmark, public hooks, API documentation, recipes and tooling. The SDK lint job also checks generated API files and documented prop types.
- Size Limit runs on PRs that can change the package bundle.

Storybook, both benchmarks and AI UI also run weekly and support manual runs. Update their path lists when adding dependencies. New PR revisions and branch pushes supersede older runs of the same workflow and ref. Manual and scheduled checks have separate concurrency groups.

Node.js CI skips some changes such as Markdown documentation, stories and benchmark-only updates. Review these filters before making a workflow a required branch check.

Run the CI guard tests locally after installing the root dependencies with Node 24.

```sh
node --test scripts/*.node-test.cjs test/build/codecov-upload.integration-test.cjs
node --test test/build/browser-ci-capacity.integration-test.cjs test/build/firefox-process.integration-test.mjs
```
