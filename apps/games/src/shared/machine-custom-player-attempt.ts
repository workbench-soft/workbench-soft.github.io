import { type Blueprint, type Kind, type Part } from './machine.ts';
import { requireCustomBuildPositions } from './machine-custom-build-area.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { copyPart, hasMechanicalSettings } from './machine-part-settings.ts';
import { matchesMissionValue } from './machine-custom-canonical.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { solveCustomLevel } from './machine-custom-draft-verify.ts';
import { decodePlayerChallenge } from './machine-custom-player-import.ts';
import type { PlayerChallenge } from './machine-custom-player.ts';
import type { ReferenceWire } from './machine-puzzle-builder.ts';
import { customLinks, levelConnections } from './machine-custom-connections.ts';

// Starting parts are never accepted from a player. Only a bounded set of
// additional parts and connections within the per-kind budgets is supplied.
export function playerDesign(challenge: PlayerChallenge, placed: readonly Part[], wires: unknown = []): Blueprint {
  if (placed.length > challenge.level.budget) throw Error('The part budget is exhausted.');
  const design = { parts: [...challenge.level.parts, ...placed], links: [] };
  if (!isBlueprint(design)) throw Error('Invalid or duplicate player part.');
  requireCustomBuildPositions(challenge.buildArea, placed);
  const used = new Map<Kind, number>();
  for (const part of placed) {
    if (
      !/^player-[0-9]{1,12}$/.test(part.id) ||
      hasMechanicalSettings(part) ||
      !matchesMissionValue(part, copyPart(part))
    )
      throw Error('Invalid player part or locked part edit.');
    const count = (used.get(part.kind) ?? 0) + 1;
    if (count > (challenge.level.inventory[part.kind] ?? 0))
      throw Error('That part is not available in the inventory.');
    used.set(part.kind, count);
  }
  const parts = design.parts.map(copyPart);
  return { parts, links: customLinks(parts, wires, levelConnections(challenge.level)) };
}

export async function runPlayerAttempt(
  input: unknown,
  placed: readonly Part[],
  signal?: AbortSignal,
  wires: readonly ReferenceWire[] = [],
) {
  signal?.throwIfAborted();
  const challenge = decodePlayerChallenge(input);
  const design = playerDesign(challenge, placed, wires);
  const initial = playerDesign(challenge, []);
  const issue = mechanicalRunIssue(initial, -1) ?? mechanicalRunIssue(design, -1);
  if (issue) throw Error(issue);
  if ((await solveCustomLevel(challenge.level, initial, signal, challenge.maxTicks)) !== undefined)
    return { kind: 'trivial' } as const;
  const ticks = await solveCustomLevel(challenge.level, design, signal, challenge.maxTicks);
  signal?.throwIfAborted();
  return ticks === undefined ? ({ kind: 'unsolved' } as const) : ({ kind: 'solved', ticks } as const);
}
