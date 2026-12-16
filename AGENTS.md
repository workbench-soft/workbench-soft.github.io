# Workbench Soft studio agent instructions

## Design system

Before planning or editing UI, agents MUST read the [pinned design rules](design/vendor/wbs/DESIGN.md)
and the [canonical design source](https://github.com/workbench-soft/agent-skills-private/blob/main/DESIGN.md).
Agents MUST check the source SHA in [the manifest](design/vendor/wbs/manifest.json)
and use the matching catalog and token guide to choose an existing role or component.

Agents MUST load the [design-tools skill](https://github.com/workbench-soft/agent-skills-private/blob/main/skills/design-tools/SKILL.md)
before running design tooling. The skill gives the commands for snapshot sync,
offline integrity checks, raw-color checks and exact-value CSS migration.
Agents MUST run applicable checks from a clean consumer checkout and review the diff.
Generated files under `design/vendor/wbs/` MUST come from the canonical
generator. A UI PR MUST record rendered evidence and the approved snapshot SHA.
