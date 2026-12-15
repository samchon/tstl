# Instruction writing

Apply the [writing rules](documentation.md). An instruction states only what its reader cannot infer from the request, the code or a linked page.

## Task instructions

Give the deliverable, recipient, acceptance checks, choices reserved for the user and the delegated decisions to report.

When a task has optional routes, state the default first and give each route its enabling condition. For each creation step, state its output and the decisions it owns. Link to the checks that verify it.

Prescribe a method only when it prevents a known failure.

## Quality checks

Put each quality rule in the skill that owns the work it governs.

Give each statement one checkable assertion with its exceptions. Say whether a failure list is exhaustive. When an item can fail by omission and by excess, judge both together.

Group judgments that share the task, inputs and repair owner. Give the overall outcome its own item. Record the support and limits of a new quality claim before adopting it.

Enforce a universal rule with a hook or executable check when a program can decide it. Update the check with its instructions. Reuse tested helpers for repeated deterministic work. Link a command from the resource that uses it, and draw its examples from existing callers.

## Model configuration

Keep model, effort and tools in run configuration. Consult the [GPT-6.2 prompting guide](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-6.2-astra#prompting-best-practices) for model-dependent changes.
