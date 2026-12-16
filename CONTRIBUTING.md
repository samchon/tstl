# Contribution Guide
## Publishing a Issue
Thanks for your advise. Before publishing a issue, please check some components.

### 1. Search for duplicates
Before publishing a issue, please check whether the duplicated issue exists or not.
  - [Ordinary Issues](https://github.com/samchon/tstl/issues)

### 2. Did you find a bug?
When you reporting a bug, then please write about those items:

  - What version of TSTL you're using
  - If possible, give me an isolated way to reproduce the behavior.
  - The behavior your expect to see, and the actual behavior.

### 3. Do you have a suggestion?
I always welcome your suggestion. When you publishing a suggestion, then please write such items: 

  - A description of the problem you're trying to solve.
  - An overview of the suggested solution.
  - Examples of how the suggestion whould work in various places.
    - Code examples showing the expected behavior.
  - If relevant, precedent in C++/STL can be useful for establishing context and expected behavior.



## Contributing Code
### Test your code

Use the pnpm version pinned in `package.json`. The root test command runs
every unit suite.

```powershell
pnpm install --frozen-lockfile
pnpm lint
pnpm test
```

`pnpm lint` type-checks and lints the source, tests and benchmarks. Use
`pnpm test:coverage` for the coverage report, `pnpm build` to build the
library, `pnpm test:entry` to check its built entry points, `pnpm test:jsdoc`
to check that every built declaration carries a JSDoc comment and
`pnpm benchmark` to run benchmarks.
The VS Code launch configuration runs the unit suite of the open file.

### Adding a Test
Each unit suite sits beside its source as `<owner>.test.ts`, such as
`src/container/Vector.test.ts` for `src/container/Vector.ts`. Write each case
with Vitest's `test` and `node:assert/strict`, and import the code under test
by relative path:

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



## Sending a Pull Request
Thanks for your contributing. Before sending a pull request to me, please check those components.

### 1. Include enough descriptions
When you send a pull request, please include a description, of what your change intends to do, on the content. Title, make it clear and simple such below:
  - Refactor features
  - Fix issue #17
  - Add tests for issue #28

### 2. Include adequate tests
As I've mentioned in the `Contributing Code` section, your PR should pass the test-automation module. Your PR includes *new features* that have not being handled in the ordinary test-automation module, then also update *add the testing unit* please.

If there're some specific reasons that could not pass the test-automation (not error but *intended*), then please update the ordinary test-automation module or write the reasons on your PR content and *const me update the test-automation module*.

### 3. Follow coding conventions
The basic coding convention of STL is the [`snake_case`](https://en.wikipedia.org/wiki/Snake_case). TypeScript-STL follows the basic coding convention; `snake_case`. However, there's a difference when naming the classes. TSTL uses `snake_case` and [`PascalCase`](https://en.wikipedia.org/wiki/PascalCase) on the classes at the same time. 

```typescript
export class Vector<T> // class base: PascalCase
{
    // methods: snake_cases
    public push_back(val: T): void;
    public pop_back(): void;
}
export import vector = Vector; // class alias := snake_case

// global functions: snake_case
export function less_equal_to<T>(x: T, y: T): boolean;
export function sleep_until(at: Date): Promise<void>;
```

Thus, when you creating a new class, the make it to follow the [PascalCase] and make an alias following the `snake_case`. Methods in the classes or global functions, they just use the basic coding convention; `snake_case`.

  - The detailed coding convention will be provided soon.



## Releasing

Set the version in `package.json` and push a matching tag such
as `v3.0.1`, `v3.0.1-next.0`, or `v3.0.1-rc.0`. The release workflow runs
the full suite, publishes to the corresponding npm dist-tag, and creates
GitHub release notes. Configure npm trusted publishing for `samchon/tstl`
and workflow `release.yml` before the first release.

## References
I've referenced contribution guidance of the TypeScript.
  - https://github.com/Microsoft/TypeScript/blob/master/CONTRIBUTING.md