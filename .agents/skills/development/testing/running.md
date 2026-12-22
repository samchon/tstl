# Running

Reproduce a defect at its public entry point. For an added or changed regression test, record its failure on the unrepaired code as [repair](../repair.md#the-fix) describes.

## Local runs

| Cases | Command |
| --- | --- |
| Every unit suite | `pnpm test` |
| Every unit suite with coverage | `pnpm test:coverage` |
| Selected suites | `pnpm exec vitest run <path>`, such as `src/container/List.test.ts` or `src/container` |
| The entry points, after a build | `pnpm test:entry` |
| The JSDoc of each built declaration, after a build | `pnpm test:jsdoc` |
| Benchmarks | `pnpm benchmark` |

The runner fails when no suite matches the selection. Record the selected suites, the behavior they exercise and the results.

## CI

| Workflow | Checks |
| --- | --- |
| `build.yml` | Builds the package and checks the entry points and the JSDoc of every built declaration; in a parallel job, type-checks and lints every source and fails when `pnpm format` changes a file |
| `test.yml` | Runs the unit suites with coverage on Node 22 and 24 |
| `release.yml` | Lints, tests, builds and checks a pushed version tag, publishes it to npm and writes the release notes |

`build.yml` and `test.yml` run on every pull request and on every push to `master`. A push to another branch runs them only through its pull request, where a new commit cancels the run of the previous one.
