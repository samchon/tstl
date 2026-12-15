# Running

Reproduce a defect at its public entry point. For an added or changed regression test, record its failure on the unrepaired code as [repair](../repair.md#the-fix) describes.

## Local runs

| Cases | Command |
| --- | --- |
| Every test and the entry-point check | `pnpm test` from the root |
| One case after a build | `node test/lib/test <behavior>` from the root, naming `test_<behavior>` without its prefix |
| Every case but one | `node test/lib/test --exclude <behavior>` |
| Benchmarks | `pnpm benchmark` |

The runner fails when no case matches the selection. Record the selected cases, the behavior they exercise and the results.

## CI

| Workflow | Checks |
| --- | --- |
| `build.yml` | Builds the package and uploads `packages/tstl/lib`; called by the other workflows |
| `test.yml` | Runs the tests and the entry-point check against that build on Node 20 and 24, on every push and pull request |
| `release.yml` | Runs the suite, publishes a pushed version tag to npm and writes the release notes |
