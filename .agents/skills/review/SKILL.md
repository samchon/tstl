---
name: review
description: Runs TSTL's self-review of a change.
---

# Review

## Review rules

Read the declared scope as a whole in the current checkout each round. Review every feature in it, including those already considered done. Trace the scope from each public entry point through its implementation, `ranges` overloads, consumers, tests, emitted declarations, CI and both module formats. For a change to documents or skills only, review only its diff.

Judge a change by the contracts it must satisfy and its measured cost, never by identity with the output it replaces. Check each changed public declaration against the [compatibility contract](../project/SKILL.md#compatibility).

Fix defects introduced, worsened or already present within the scope. Report defects outside it.

For a finding based on the [writing rules](../prompting/documentation.md), name the misreading it causes. Discard unsupported preferences.

Review the implementation, its callers and its tests in complete rounds. Check declared behavior and limits against the code and its sources. Verify each finding with a reproduction or a concrete contractual difference. Fix each round's findings by cause until a round finds no defect. Give each reviewer the decisions settled in earlier rounds.

When findings recur, check the design and simplify or revert it.

## Overall self-review

Review the base-to-head diff and uncommitted work. Report:

- the final round and any unresolved findings;
- every check that could not run.

## Individual self-review

In an issue campaign, review one pushed commit's diff.
