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

## Packages

| Path | Owns |
| --- | --- |
| `packages/tstl` | The published `tstl` package: source, build, CommonJS and ESM bundles, declarations and API documentation |
| `test` | The private `@tstl/test` workspace: tests and benchmarks that import the built package |

`src/internal/` holds code the package uses but does not document. Its declarations can still be public when a public declaration refers to them.

Edit only the root README. The build and `prepack` copy it into `packages/tstl` for npm, so check its links from the published package page.

## Commands

Run each from the repository root.

| Command | Does |
| --- | --- |
| `pnpm install --frozen-lockfile` | Reproduce the workspace |
| `pnpm build` | Compile `packages/tstl` and copy the root README into it |
| `pnpm test` | Build, then run every test and the entry-point check |
| `pnpm benchmark` | Build, then run the benchmarks |
| `pnpm api` | Generate the API documentation into `lib/api` |
| `pnpm prettier` | Format the source and tests |

Releases are tag-driven through `release.yml`. Leave versions, tags and releases to the maintainer.
