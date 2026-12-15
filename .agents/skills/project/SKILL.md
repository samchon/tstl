---
name: project
description: Defines TSTL's product contract, public compatibility, package layout and commands.
---

# Project

## Product contract

TSTL ports the C++ standard library's containers, iterators, algorithms, functional objects, numeric functions, exceptions and threading primitives to TypeScript. The C++ standard defines each feature's accepted input, result, mutation, ordering, iterator validity and complexity. A TypeScript adaptation, such as an asynchronous mutex or a `ranges` overload taking an array, keeps the standard's semantics wherever the language allows.

A new public feature needs a C++ standard library counterpart and the user's authorization.

## Compatibility

TSTL is released on npm, so every change keeps the public API of the latest release. The public API is everything reachable from the emitted declarations of the package entry point:

- exported names, namespaces (`std`, `std.base`, `std.experimental`, `std.ranges`) and the default export;
- class, interface and function signatures, overloads, type parameters and their constraints;
- module paths the package manifest exports, for both `require("tstl")` and `import "tstl"`;
- the thrown exception types and iterator validity the standard and the documentation define.

Never remove, rename or narrow any of them. Never add `@internal` to a public declaration: `stripInternal` removes it from the emitted declarations.

Everything else may change. Rewrite internal logic when it improves correctness, cost or clarity. Fix every defect found against the standard or the documentation, and state the corrected behavior in the pull request.

Verify compatibility by comparing the emitted declarations of the base and the change, and by exercising both module formats from a packed archive.

## Layout

The repository root is the published `tstl` package.

| Path | Owns |
| --- | --- |
| `src` | The package source, with each unit suite beside its source as `<owner>.test.ts` |
| `src/internal/test` | Helpers shared by the unit suites |
| `benchmark` | Benchmarks that run the source |
| `scripts` | The entry-point check of the built package and the TypeScript resolution hook of `pnpm api` |
| `lib` | The build: CommonJS and ESM modules and declarations, plus the API documentation in `lib/api`, which the npm package excludes |

`src/internal/` holds code the package uses but does not document. Its declarations can still be public when a public declaration refers to them.

The npm package page shows the root README, so check its links from there.

## Commands

Run each from the repository root.

| Command | Does |
| --- | --- |
| `pnpm install --frozen-lockfile` | Reproduce the dependencies |
| `pnpm build` | Compile the package into `lib` |
| `pnpm lint` | Type-check and lint every source |
| `pnpm test` | Run every unit suite |
| `pnpm test:coverage` | Run every unit suite with coverage |
| `pnpm test:entry` | Check the built entry points |
| `pnpm benchmark` | Run the benchmarks |
| `pnpm api` | Generate the API documentation into `lib/api` with TypeDoc, reading the sources through TypeScript 6; any TypeDoc warning fails it |
| `pnpm format` | Format the source, tests and benchmarks |

Releases are tag-driven through `release.yml`. Leave versions, tags and releases to the maintainer.
