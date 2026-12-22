---
name: development-testing
description: Type-checks, writes and runs TSTL tests and checks.
---

# Testing

## Type checking

`pnpm build` type-checks and lints the package source and the unit suites in one `ttsc` run. Report any file outside it, such as a benchmark, as unchecked.

## Checks

| Read | For |
| --- | --- |
| [Unit tests](unit.md) | Check behavior in memory |
| [Package checks](package.md) | Exercise the built entry points, declarations and archive |
| [Running](running.md) | Select and run tests locally or in CI |
