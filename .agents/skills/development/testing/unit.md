# Unit tests

## What to test

Write unit tests for non-trivial behavior that can break:

- algorithms and their ordering, stability and complexity bounds;
- container invariants, iterator validity and round trips between containers;
- standard reference results, such as published special-function values;
- domain boundaries, edge cases, refusals and exception contracts;
- lock, wait and notification orderings;
- bug regressions, reduced to the smallest input that reproduces the failure.

Write no case for a constant, a copy, or a getter that returns a stored field without a branch. Read such a getter only inside a case on the behavior that sets its value. Test a private helper, wrapper or delegator through the public function that calls it. Give each public wrapper or delegator one case that observes its result. Write no assertion that repeats the implementation formula or echoes a fixture shape.

Test behavior alone. The compiler checks the types, so write no compile-time assertion, no case on a list or an order of exports, no check that a member exists, and no case for a call or a callback result that the declared types forbid.

The suites are the only proof that a change keeps the package correct, so they must fail on any regression. Give every public function, overload, branch, boundary and documented exception a case that observes its result, and guard every documented complexity bound.

## Expectations

Derive each expectation independently of the code under test, by hand, from the [standard's contract](../contracts.md), from an independent array model or from a published reference. Never take a second path through TSTL as the expectation. Compare floating-point results within a stated tolerance, never by deep equality.

Choose cases on both sides of each decision that can fail. Use the smallest deterministic case that exposes it; one well-chosen case can check the returned position, the range boundaries, the retained values and the tie order together. Cover one representative path through each implementation that shares a cause, such as one container per shared base.

## Work-count guards

Guard complexity deterministically. Count comparisons, assignments or iterator moves through a counting comparator or iterator, never through test-only production parameters or wall-clock assertions.

For asynchronous code, assert completion order or state transitions. Use a deadline only to stop a stalled test.

Drive the timeouts, expiries and sleeps of the code under test with the runner's fake timers. Restore real timers after each case.

## Suites

Put each suite beside the source file of the identity it covers, as `src/<path>/<owner>.test.ts`. Register each case with `void test("<behavior>", ...)` from `vitest` and assert with `node:assert/strict`.

Import the code under test by relative path. Keep shared fixtures in `src/internal/test/`, which the build, the declarations and the coverage report exclude. Keep cases independent. Replace no global or foreign method except through the runner's fake timers.
