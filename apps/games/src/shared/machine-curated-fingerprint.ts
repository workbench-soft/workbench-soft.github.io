import type { Level } from './machine-level-types.ts';
import type { Part } from './machine.ts';
import { digest } from './machine-mission-rule-digest.ts';
import { instanceParameters, instanceParameterValue } from './machine-instance-parameters.ts';
import { terrainConcept } from './machine-curated-terrain-fingerprint.ts';

const canonical = (value: unknown) =>
  JSON.stringify(value, (_key, item: unknown) =>
    item && typeof item === 'object' && !Array.isArray(item)
      ? Object.fromEntries(Object.entries(item).toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : item,
  );
const sorted = (values: unknown[]) => values.map(canonical).toSorted();
const settings = (part: Part) => ({
  kind: part.kind,
  ...Object.fromEntries(
    instanceParameters(part.kind)
      // G13 length and mirror change the form, not the concept.
      .filter((parameter) => parameter.key !== 'size' && parameter.key !== 'flip')
      .map((parameter) => [parameter.key, instanceParameterValue(part, parameter)]),
  ),
});

// Positions, rotations, names and hint text cannot manufacture a new concept.
// Keep actual mechanisms, payloads, permissions, resource limits and timed goals.
export async function conceptFingerprint(level: Level): Promise<string> {
  const ids = new Map(level.parts.map((part) => [part.id, 'part:' + canonical(settings(part))]));
  for (const role of level.evidenceRoles ?? []) ids.set(role.id, 'role:' + role.kind);
  const identify = (value: string) => ids.get(value) ?? value;
  const pattern = (rule: Record<string, unknown>) => ({
    ...rule,
    sourceId: identify(String(rule.sourceId)),
    targetId: identify(String(rule.targetId)),
  });
  const terrain = terrainConcept(level);
  return digest({
    ...(terrain ? { terrain } : {}),
    parts: sorted(level.parts.map(settings)),
    inventory: level.inventory,
    budgets: [level.budget, level.wires, level.transmissions, level.ropes, level.springs, level.welds, level.hoses],
    completion: level.completion,
    goals: sorted(
      level.goals.map(({ x: _x, y: _y, id, viaIds, evidence, ...goal }) => ({
        ...goal,
        id: identify(id),
        viaIds: viaIds?.map(identify),
        evidence: evidence && {
          sequence: evidence.sequence?.map(pattern),
          alternatives: evidence.alternatives && sorted(evidence.alternatives.map((route) => route.map(pattern))),
          forbidden: evidence.forbidden && sorted(evidence.forbidden.map(pattern)),
        },
      })),
    ),
  });
}
