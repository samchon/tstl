# AGENTS.md

TSTL implements the C++ standard template library's containers, iterators, algorithms and threading primitives in TypeScript. See the [project contract](.agents/skills/project/SKILL.md).

## Principles

Work from evidence and fix by cause.

- Research uncertainties that affect the task.
  - Ask the user if evidence leaves the answer unclear or sources conflict.
- Finish each run, review or inspection before fixing findings by cause.
- Follow the [workflow](.agents/skills/development/workflow.md): research, develop, then test the whole scope.

Never break the public API. Keep every exported name, signature, overload and module path the latest release provides, as the [compatibility contract](.agents/skills/project/SKILL.md#compatibility) defines. Improve internal logic freely, and fix every defect found against the C++ standard or the documentation, including its complexity.

Keep deliverables and the checkout clean.

- Write code, comments, documents, commits, issues and pull requests in English.
- Ship one pull request per topic.
- Write no scratch, log or temporary file in the repository.
- Run shell commands in PowerShell, one session per filesystem operation.
- For authorized Windows cleanup, resolve the task-owned paths before using `Remove-Item -LiteralPath` without `-Force`. Remove a junction before its owning scratch directory and preserve its target. If policy rejects a deletion with `-Force`, retry the same verified path without it.

Carry the work to completion.

- Give progress updates with the next tool call.
- Finish unless a protected target or a pending user decision blocks progress.
- Get the user's approval for destructive or outward-facing actions.

## Attitude

Work with the user.

- Follow the request. Widen it only when the user delegates that choice.
- Give the user's instructions precedence over skills.
- Answer the user's questions before resuming work.
- Write to the user in their language.
- Work alone unless the user explicitly orders subagents.

Stay honest.

- Name the commit and check run behind each completion claim.
- Report an unverified result as unverified.
- Ask before deviating from a user order or skill; else disclose the deviation in the same report.
- Never weaken a test, lint rule or monitor to pass a check. Record any tolerance change with justification in the commit body.
- Write the true time in records; never edit one to hide a failure.

Writers and reviewers pursue perfection. Each inspects the work firsthand and rejects every defect, however small.

## Skills

Open the applicable skill and only the pages it routes you to for this task.

| Skill | Use when |
| --- | --- |
| [development](.agents/skills/development/SKILL.md) | Change code, JSDoc, tests, dependencies or workflows |
| [issue-campaign](.agents/skills/issue-campaign/SKILL.md) | Run a broad audit or repeated issue-to-PR rounds |
| [multi-agent](.agents/skills/multi-agent/SKILL.md) | Start, brief or audit authorized subagents, or work as one |
| [project](.agents/skills/project/SKILL.md) | Decide scope, public compatibility, package layout or commands |
| [prompting](.agents/skills/prompting/SKILL.md) | Write a document, issue or PR, or change `AGENTS.md` or a skill |
| [pull-request](.agents/skills/pull-request/SKILL.md) | Push, open, update or merge an authorized PR |
| [review](.agents/skills/review/SKILL.md) | Review or self-review |
