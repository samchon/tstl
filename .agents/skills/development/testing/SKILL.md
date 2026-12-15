---
name: development-testing
description: Type-checks, writes and runs TSTL tests and checks.
---

# Testing

## Type checking

`pnpm build` type-checks the package source, and the test build type-checks the tests against the built declarations. Report any file outside both programs as unchecked.

## Checks

| Read | For |
| --- | --- |
| [Unit tests](unit.md) | Check behavior in memory |
| [Package checks](package.md) | Exercise the built entry points, declarations and archive |
| [Running](running.md) | Select and run tests locally or in CI |
