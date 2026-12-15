# Skill structure

## Rule ownership

Give each section one purpose and each rule one owner. Resolve overlap and conflicts at the owner.

Fix the application when an existing rule covers the failure. Fix the owner and its inbound links when a rule is missing or conflicts.

Record a lesson from a task or campaign at the owner of the rule it adds or changes. Keep no separate list of lessons.

When shortening instructions, keep every rule. Delete a sentence only after its rule lives at its owner or in an executable check.

Content the reader already has from the code, a linked page or general knowledge is not a rule. Neither is a repeat of a rule outside its owner or an entry file. Delete such content without moving it first.

## Entry files

Use `AGENTS.md` as the sole entry file for agent instructions. Keep the root file under 200 lines. Include there only the rules a reader needs across sessions or to start, and give each top-level skill a verb-led trigger.

Put a rule that holds only inside one folder, such as a package, in that folder's `AGENTS.md`. Keep skills for practice that holds across folders.

Open a folder's `AGENTS.md` with a brief definition of its module: what it is, what it owns and what belongs elsewhere. Follow it with the points to note when working there, the rules and pitfalls the code cannot show.

An `AGENTS.md` may briefly restate an essential rule its readers need before following a link. Link to the rule owner for the full guidance.

Keep rules for agents out of READMEs, which introduce the project to people. Cite a README only for the commands it documents.

## Skill files

Give each distinct skill a top-level `.agents/skills/<name>/SKILL.md`. Match `name` to its directory using at most 64 lowercase letters, digits and hyphens. Give the skill a short, specific third-person description.

## Headings

Use short, distinct sentence-case headings. Group related topics under an H2 and use H3s for its subsections.

Use heading slugs as link targets. Add an explicit anchor only when a link must survive a rename and the renderer supports it.

## Portals and resources

Start at the root `AGENTS.md` and follow the `SKILL.md` and task links that match the task. Open only the resources the current task needs.

When a skill covers several substantial topics that can be read independently, make `SKILL.md` a portal. Keep the scope, shared rules and task-specific links there, and put each topic in its own document in the skill folder. Nest folders and portals when they help a reader reach the right topic.

Give each resource one task and a name that describes it. Name a child router for its parent and folder.

## Link direction

Link from a portal to its children and from a consumer to the rule it uses. A child never links to an ancestor, and a rule never links to its consumers.

Keep the link graph acyclic: no page links, directly or through other pages, back to a page that leads to it.

A folder's `AGENTS.md` links to the skills it applies. A skill never links to a folder's `AGENTS.md`.

## Shared skills

Share only rules valid for every receiving project. Name tools, owners and records by role. Leave project decisions and paths to project skills and model-specific settings to the task.
