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
| `build.yml` | Fails when `pnpm format` changes a file, builds the package, type-checks and lints every source, checks the entry points and checks that every built declaration carries a JSDoc comment, on every push and pull request |
| `test.yml` | Builds the package and runs the unit suites with coverage on Node 22 and 24, on every push and pull request |
| `release.yml` | Builds and tests a pushed version tag, publishes it to npm and writes the release notes |
