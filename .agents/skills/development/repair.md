# Repair

## Before editing

Read the implementation, callers, contracts and tests to identify the invariants it owns. Reproduce failures at their public entry points, including the `ranges` overload that wraps the iterator form. Keep the inputs and acceptance criteria fixed when comparing causes.

Locate the first stage that violates the [contract](contracts.md). Check an observation that could disprove the suspected cause. If it does, revisit the stage's inputs, outputs and algorithm assumptions before changing parameters or adding fallbacks. If a reference implementation informs the repair, cite its revision and symbol and identify which of its assumptions apply.

Group findings by cause. Trace each cause and fix through consumers, base classes, every container sharing the implementation, failure paths and both module formats.

## The fix

Fix each cause at its owner and delete the compensations the fix makes unnecessary. Keep the public API [compatible](../project/SKILL.md#compatibility).

Before the fix lands, run each regression test the repair adds or changes on the unrepaired code. Record the failure it showed where the change records its verification, such as its pull request or commit message. A test that passes there does not guard the defect, so change it until it fails. A test of new behavior that repairs nothing needs no such run.

Verify the corrected and preserved behavior of every affected case with the development checks.
