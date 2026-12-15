# Audits

Stay read-only. Inspect completed actions and live processes. Contact workers only to warn them of violations. Request no reports and impose no conditions on future work.

## Inspect the team

Check every agent, including the supervisor, against user orders, the brief, project instructions and all applicable skills, including those the brief omitted.

Read diffs, commits, files, dossiers, running commands and timings. Inspect the latest completed checks, logs and artifacts. Match each result to its revision, case and files.

Look for all violations, including these.

- Work outside scope, skipped reading, hardcoded values, monkey patches, symptom fixes and departures from the [workflow](../development/workflow.md).
- [Roster](supervisor.md#roster) errors such as excess workers, multiple writers and unnecessary splits.
- Incomplete [briefs](supervisor.md#briefs), queued orders, unauthorized [messages](supervisor.md#messages), premature [reports](worker.md#reports) and requests for the supervisor to decide within a worker's scope.
- Unauthorized [approvals](supervisor.md#decide-requests-to-stop), premature grants, stops without permission and agents delaying or sequencing each other's work.
- Missed [departures](supervisor.md#check-departures), unassigned checks, inactive owners with actionable work and unjustified [retirements or replacements](supervisor.md#retire-or-replace).

## Warn the owner

Trace each violation to its cause. Warn the supervisor if the brief omitted a required instruction. Otherwise warn the violator directly. If the recipient is inactive or unreachable, notify the supervisor for recovery.

Send one immediate warning per cause naming the agent, rule, locations and correction. Flag missed warnings as violations. Report repeats after correction to the supervisor. Recheck open findings at the next audit.

## Report each interval

Report to the supervisor at the session interval. Read the clock at delivery. If late, give the scheduled time and cause. Keep the original schedule.

- Give the revision, check status, findings and warnings.
- Deduplicate native and delegated agents by ID. Give the active count and one short line per active agent, including yourself, with its name and work.
- List queued assignments separately.
- Cover every roster change since the last report, including missed intervals. List each departure even if the agent returned. Give the reason or mark it unknown, and state the recovery outcome. Say when nobody stopped.

At the end of the audit assignment, follow the [stop procedure](worker.md#request-permission-to-stop).
