import { type Blueprint, type Kind, type Part } from './machine.ts';
import { requireCustomBuildPositions } from './machine-custom-build-area.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { copyPart, hasMechanicalSettings } from './machine-part-settings.ts';
import { matchesMissionValue } from './machine-custom-canonical.ts';
import type { PlayerChallenge } from './machine-custom-player.ts';
import { customLinks, levelConnections } from './machine-custom-connections.ts';
import { customError } from './machine-custom-error.ts';

// Starting parts are never accepted from a player. Only a bounded set of
// additional parts and connections within the per-kind budgets is supplied.
export function playerDesign(challenge: PlayerChallenge, placed: readonly Part[], wires: unknown = []): Blueprint {
  if (placed.length > challenge.level.budget) throw customError('budgetSpent');
  const design = { parts: [...challenge.level.parts, ...placed], links: [] };
  if (!isBlueprint(design)) throw customError('part');
  requireCustomBuildPositions(challenge.buildArea, placed);
  const used = new Map<Kind, number>();
  for (const part of placed) {
    if (
      !/^player-[0-9]{1,12}$/.test(part.id) ||
      hasMechanicalSettings(part) ||
      !matchesMissionValue(part, copyPart(part))
    )
      throw customError('part');
    const count = (used.get(part.kind) ?? 0) + 1;
    if (count > (challenge.level.inventory[part.kind] ?? 0)) throw customError('partStock');
    used.set(part.kind, count);
  }
  const parts = design.parts.map(copyPart);
  return { parts, links: customLinks(parts, wires, levelConnections(challenge.level)) };
}
