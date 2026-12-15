# Package checks

Run these checks when a change touches the build, the manifest, the entry points or anything reachable from the emitted declarations.

## Entry points

`scripts/entry-points.mjs` imports the built package as ESM and CommonJS, compares their exports and runs one algorithm. Extend it when an entry point or export map changes.

## Declarations

Compare the emitted `lib/**/*.d.ts` of the base and the change. Every removed or narrowed declaration breaks the [compatibility contract](../../project/SKILL.md#compatibility). A change that touches only comments must leave them identical once comments are stripped.

## Archive

Run `pnpm pack`. Install the archive in a temporary consumer outside the repository and exercise `require("tstl")` and `import "tstl"` there. Check that the archive holds the README, license, `lib/` and `src/`, and no unit suite, file of `src/internal/test` or file of `lib/api`.
