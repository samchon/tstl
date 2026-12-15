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

Put each suite beside the source file of the identity it covers, as `src/<path>/<owner>.test.ts`. Register each case with `void test("<behavior>", ...)` from `vitest` and assert with `node:assert/strict`.

Import the code under test by relative path. Keep shared fixtures in `src/internal/test/`, which the build, the declarations and the coverage report exclude. Keep cases independent.

Verify time-dependent behavior, such as timeouts, expiry and sleeps, with the test runner's fake timers; replace no other global or foreign method. Restore real timers after each case, and cover both sides of each deadline: just before it and at or after it.

A compile-time assertion is a unit test only when it guards a public declaration that was once broken; name the defect in the case.