---
name: issue-campaign
description: Runs discovery rounds and lands their issues in one pull request per cycle.
---

# Issue campaign

Audit the target branch. When authorized, resolve the accepted issues in one pull request per cycle.

Stay within the authorized phases and the campaign's topic:

- An audit-only request publishes and pushes nothing.
- Report at once any work that must reach beyond the topic.

Finish when:

- the latest baseline has no findings;
- every accepted issue is closed;
- the campaign's branches are deleted and its pull requests closed.

## Discovery

1. Run a complete round over the declared scope under the [review rules](../review/SKILL.md#review-rules).
   - Include real workflows and related issues and pull requests.
   - Check behavior against the documented API and its callers even where tests pass.
2. Check each finding's owner, history and duplicates.
3. Accept, merge, split or reject each finding.
4. Repeat full rounds on one baseline until one yields no accepted finding.

The last round freezes the accepted set. A target-branch change restarts discovery.

## Issues

With publication authority, publish each accepted issue under the [body](../pull-request/SKILL.md#body) rules, written so a fresh agent can start from it alone:

- the problem, its reproduction and root cause;
- the affected behavior and cases;
- the required behavior;
- acceptance cases with commands;
- dependencies.

## Pull request

1. Branch from the baseline and push an empty commit.
2. Open a draft pull request listing every cycle issue without closing keywords.
3. Implement every issue in dependency order, with its tests.
4. After each pushed commit, run an [individual self-review](../review/SKILL.md#individual-self-review).
5. On the integrated head, run an [overall self-review](../review/SKILL.md#overall-self-review) while CI runs.
6. Fix every failed check, pre-existing ones too, and repeat on the new head.
7. Once one head is green and review-clean, [merge](../pull-request/SKILL.md#merging).
8. Delete the topic branch.
9. Start the next cycle.

Drop an issue only as a duplicate, invalid, out of scope or externally blocked, and say so on the issue.

Close each verified issue before merge under [closing issues](../pull-request/SKILL.md#closing-issues), and reopen it if its fix is reverted or regresses. For an issue that must stay open until merge, end its resolving commit with `Close #n: <title>`, remove the line when reverting, and confirm in `git log origin/master..HEAD` before merging that its fix remains.

## Handoff

When the user ends a campaign, hand off unfinished work and its checks as they stand:

1. Relay the end order to every worker; each commits its changes, then stops.
2. Publish one handoff issue that holds everything a fresh session needs.
3. Comment on each open issue with its progress and the handoff.
4. Close only issues whose acceptance criteria are met.
5. State met and unmet criteria in the PR body; merge as the user directs.

The handoff issue holds:

- the user's standing rules;
- where the code, tools and tests are;
- the baseline results;
- each open item, in order, with:
  - its verified cause and the measurements that ruled out others;
  - the code it involves;
  - the next action;
- every finding a successor needs, written in the issue itself.
