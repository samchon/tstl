# Unit tests

## What to test

Write unit tests for non-trivial behavior that can break:

- algorithms and their ordering, stability and complexity bounds;
- container invariants, iterator validity and round trips between containers;
- standard reference results, such as published special-function values;
- domain boundaries, edge cases, refusals and exception contracts;
- lock, wait and notification orderings;
- bug regressions, reduced to the smallest input that reproduces the failure.

Write no unit test for constants, trivial 1-to-15-line getters, field readers, copies, wrappers or delegators. Write no existence check, type check, or assertion that repeats the implementation formula or echoes a fixture shape. Test small private helpers through the public owner that calls them.

## Expectations

Derive each expectation independently of the code under test, by hand, from the [standard's contract](../contracts.md), from an independent array model or from a published reference. Never take a second path through TSTL as the expectation. Compare floating-point results within a stated tolerance, never by deep equality.

Choose cases on both sides of each decision that can fail. Use the smallest deterministic case that exposes it; one well-chosen case can check the returned position, the range boundaries, the retained values and the tie order together. Cover one representative path through each implementation that shares a cause, such as one container per shared base.

## Work-count guards

Guard complexity deterministically. Count comparisons, assignments or iterator moves through a counting comparator or iterator, never through test-only production parameters or wall-clock assertions.

For asynchronous code, assert completion order or state transitions. Use a deadline only to stop a stalled test.

## Suites

Put each suite in `test/src/test/<topic>/test_<behavior>.ts`, mirroring the source topic. Export one async or sync function per case, named `test_<behavior>`; the runner calls every exported `test_` function. Throw on failure, asserting with `node:assert/strict`.

Import the library as `import * as std from "tstl"`, so tests exercise the built package. Keep shared fixtures in `test/src/test/internal/`, which the runner skips. Keep cases independent and never replace globals or foreign methods.
