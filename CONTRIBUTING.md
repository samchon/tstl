# Contribution Guide

## Issues

Search the [existing issues](https://github.com/samchon/tstl/issues?q=is%3Aissue) first.

A bug report needs:

- The TSTL version
- The shortest code that reproduces the bug
- The expected and the actual behavior, with a link to the C++ standard or reference when they differ from it

A feature request needs:

- The problem to solve
- The proposed API, with example code
- The C++ counterpart, when there is one

## Development

Use the pnpm version pinned in `package.json`.

```powershell
pnpm install --frozen-lockfile
pnpm build
pnpm test
```

| Command | Does |
| --- | --- |
| `pnpm build` | Type-checks and lints the source and the tests, then builds the library |
| `pnpm dev` | Repeats the type check, the lint and the declaration build on each change |
| `pnpm format` | Formats every file |
| `pnpm test` | Runs every unit suite |
| `pnpm test:coverage` | Reports the coverage and checks its thresholds |
| `pnpm test:entry` | Checks the built entry points |
| `pnpm test:jsdoc` | Checks that every built declaration carries a JSDoc comment |
| `pnpm benchmark` | Runs the benchmarks |

The VS Code launch configuration runs the unit suite of the open file.

### Tests

Each unit suite sits beside its source as `<owner>.test.ts`, such as `src/container/Vector.test.ts` for `src/container/Vector.ts`. Write each case with Vitest's `test` and `node:assert/strict`, and import the code under test by relative path:

```typescript
import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import { sort } from "./sort";

void test("orders the range ascending", () => {
  const values: number[] = [3, 1, 2];
  sort(begin(values), end(values));
  assert.deepEqual(values, [1, 2, 3]);
});
```

Helpers shared by several suites belong in `src/internal/test/`.

### Conventions

Name each public declaration after its C++ counterpart: `PascalCase` for classes, interfaces and type aliases, and `snake_case` for functions and methods.

```typescript
export class Vector<T> {
  public push_back(val: T): void;
  public pop_back(): void;
}

export function less_equal<T>(x: T, y: T): boolean;
export function sleep_until(at: Date): Promise<void>;
```

The [conventions](.agents/skills/development/convention.md) cover file layout, formatting and the names of non-public code.

## Pull Requests

- Keep one topic per pull request, and title it `<type>(<scope>): <subject>`, such as `fix(container): keep the order of equal keys`.
- Describe what changes and why, and link the issue it resolves.
- Add a test that fails without the change.
- Keep every exported name, signature and overload of the latest release.

## Releasing

Set the version in `package.json` and push a matching tag such as `v3.0.1`, `v3.0.1-next.0` or `v3.0.1-rc.0`. The release workflow runs the full suite, publishes to the corresponding npm dist-tag, and creates GitHub release notes. Configure npm trusted publishing for `samchon/tstl` and workflow `release.yml` before the first release.
