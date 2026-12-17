import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { isLevel, levelBlueprint, locked } from './machine-levels.ts';
import { canAddPart } from './machine-inventory.ts';
import { makeConnection } from './machine-wires.ts';
import { samePose } from './machine-edit-base.ts';
import type { RoomRecord } from './machine-room-record.ts';

export function forkRecord(value: unknown): RoomRecord | undefined {
  if (!value || typeof value !== 'object') return;
  const input = value as { catalogVersion?: unknown; level?: unknown };
  if (input.catalogVersion !== 1 || !isLevel(input.level)) return;
  const blueprint = decodeBlueprintRecord(value);
  if (!blueprint) return;
  const { design } = blueprint;
  const level = input.level;
  const required = level === -1 ? [] : levelBlueprint(level).parts.filter((p) => locked(p.id));
  const fixed = design.parts.filter((p) => locked(p.id));
  if (fixed.length !== required.length || !required.every((p) => fixed.some((q) => samePose(p, q)))) return;
  const parts = [...fixed];
  for (const p of design.parts) {
    if (locked(p.id)) continue;
    if (!canAddPart(parts, level, p.kind)) return;
    parts.push(p);
  }
  const links: typeof design.links = [];
  for (const link of design.links) {
    const a = design.parts.find((p) => p.id === link.from)!;
    const b = design.parts.find((p) => p.id === link.to)!;
    const valid = makeConnection(a, b, links, level, link.id, design.parts, link.targetPort, design.space);
    if (!valid || valid.type !== link.type || valid.from !== link.from || valid.to !== link.to) return;
    if (link.type === 'wire' ? link.length !== 0 : link.length < 12) return;
    links.push(link);
  }
  return { schemaVersion: 1, level, design, rev: 0, won: false };
}
