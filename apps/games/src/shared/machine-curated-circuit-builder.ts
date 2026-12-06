import { PARTS, type Part } from './machine.ts';
import { mission, type ReferenceWire } from './machine-puzzle-builder.ts';
import type { Goal } from './machine-level-types.ts';
import type { EventPattern } from './machine-goal-evidence.ts';
import type { CuratedMetadata, CuratedMission } from './machine-curated-types.ts';

export type CircuitSpec = {
  title: string;
  description: string;
  metadata: CuratedMetadata;
  locked: Part[];
  stages: Part[];
  connections: ReferenceWire[];
  goals: Goal[];
  completion?: 'accumulate';
};

// Short authoring aliases are resolved to immutable challenge IDs or player roles.
// Runtime objectives never depend on the reference solution's particular IDs.
export function circuit(spec: CircuitSpec): CuratedMission {
  const byAlias = new Map([...spec.locked, ...spec.stages].map((p) => [p.id.replace(/^(challenge|solution)-/, ''), p]));
  const resolve = (id: string) => {
    const p = byAlias.get(id);
    if (!p) throw Error('Unknown circuit endpoint: ' + id);
    return p.id;
  };
  const evidenceId = (id: string) => resolve(id).replace(/^solution-/, 'role-');
  const pattern = (p: EventPattern): EventPattern => ({
    ...p,
    sourceId: evidenceId(p.sourceId),
    targetId: evidenceId(p.targetId),
  });
  const goals = spec.goals.map((goal): Goal => {
    const target = byAlias.get(goal.id)!;
    const rule = goal.evidence;
    return {
      ...goal,
      id: target.id,
      x: goal.kind === 'deliver' ? goal.x : target.x,
      y: goal.kind === 'deliver' ? goal.y : target.y,
      viaIds: goal.viaIds?.map(evidenceId),
      evidence: rule && {
        schemaVersion: 1,
        ...(rule.sequence
          ? { sequence: rule.sequence.map(pattern) }
          : { alternatives: rule.alternatives.map((r) => r.map(pattern)) }),
        forbidden: rule.forbidden?.map(pattern),
      },
    };
  });
  const inventory = Object.fromEntries(
    spec.stages.map((p) => [p.kind, spec.stages.filter((q) => q.kind === p.kind).length]),
  );
  const puzzle = mission(
    spec.title,
    spec.description,
    spec.metadata.hints[0],
    spec.locked,
    goals,
    inventory,
    spec.stages,
  );
  puzzle.level.evidenceRoles = spec.stages.map((p) => ({
    id: p.id.replace(/^solution-/, 'role-'),
    kind: p.kind,
    ...(spec.stages.filter((q) => q.kind === p.kind).length > 1 ? { zone: { x: p.x, y: p.y, radius: 60 } } : {}),
  }));
  puzzle.solutionWires = spec.connections.map(([from, to, port]) =>
    port ? [resolve(from), resolve(to), port] : [resolve(from), resolve(to)],
  );
  const mechanical = spec.connections.filter(
    ([a, b]) => PARTS[byAlias.get(a)!.kind].transmission && PARTS[byAlias.get(b)!.kind].transmission,
  ).length;
  puzzle.level.wires = spec.connections.length - mechanical;
  puzzle.level.transmissions = mechanical;
  puzzle.level.difficulty = spec.metadata.difficulty;
  if (spec.completion) puzzle.level.completion = spec.completion;
  return { ...puzzle, metadata: spec.metadata };
}
