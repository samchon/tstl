---
name: pull-request
description: Opens, updates and merges TSTL pull requests when authorized.
---

# Pull request

Use this workflow when the user or a delivery mandate authorizes the action. A request to open a pull request includes committing and pushing its changes. Leave version bumps, tags and releases to the maintainer.

## Opening a pull request

Create a `<type>/<scope>` branch from `origin/master` and stage only paths you own. When the current checkout holds another task's uncommitted work, create the branch in a separate `git worktree` instead. Commit as `<type>(<scope>): <imperative lowercase subject>`, where the type is one of `feat`, `fix`, `perf`, `refactor`, `test`, `docs`, `ci` or `chore`. Push the branch and open the pull request against `master` with the same title.

### Body

State the intent, scope, deferred work, local verification and skipped checks in the opening body. For a change that could reach the public API, state how [compatibility](../project/SKILL.md#compatibility) was verified.

Write pull requests, issues and comments under the [writing rules](../prompting/documentation.md). In PowerShell, pass text through a single-quoted here-string (`@' ... '@`) piped as UTF-8 to `--body-file -` so backticks are not parsed as escape characters, then read back the published text.

## Updating a pull request

Record later fixes and each [self-review](../review/SKILL.md) round in a `COMMENT` review, with findings attached to the lines they concern.

While the current head's `test.yml` runs, prepare and commit the next batch locally. Push only after that run finishes and its full log is available for review.

### Closing issues

Close a resolved issue as soon as its fix is committed and verified by passing tests or CI, without waiting for the pull request to merge. Cite the pull request, resolving commit SHA and passing check run in the closing comment. Keep an issue open while its checks fail, its verification is incomplete, or it is an umbrella tracker with open child issues.

When a remaining optimization or defect has no tractable fix within the pull request's scope, record its verified cause and measurements in a follow-up issue and reference it in the pull request rather than blocking merge.

## Merging

When CI is monitored, verify the required checks on the exact head. In an issue campaign, complete the [overall self-review](../review/SKILL.md#overall-self-review) on that head.

1. Squash-merge the pull request with `gh pr merge <number> --squash` or the pull request merge tool. Honor branch protection and report any block.
2. Fast-forward the local `master` with `git fetch origin master:master` when it is not checked out, or `git pull --ff-only` when it is.
3. Delete the merged branch and its worktree.
