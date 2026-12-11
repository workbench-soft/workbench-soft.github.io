import type { Part } from './machine.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { copyPart, hasMechanicalSettings } from './machine-part-settings.ts';
import { isMissionRecord, matchesMissionValue } from './machine-custom-canonical.ts';
import { customMissionText } from './machine-custom-draft.ts';
import { objectiveError } from './machine-custom-goals.ts';
import type { ReferenceWire } from './machine-puzzle-builder.ts';
import { copyWire, isWireShape } from './machine-custom-connections.ts';

// The author chooses, per draft, whether players may open the hint or the whole reference.
export type CustomReveal = 'hint' | 'solution';
export type RevealField = { reveal?: CustomReveal };
export type PlayerReveal = { hint?: string; solution?: Part[]; solutionWires?: ReferenceWire[] };

export function customRevealField(reveal: unknown, hint: string): RevealField {
  if (reveal === undefined) return {};
  if (reveal !== 'hint' && reveal !== 'solution') throw objectiveError('reveal');
  if (reveal === 'hint' && !hint.trim()) throw objectiveError('hint');
  return { reveal };
}

// Reference parts get player IDs, so a player loads them like their own construction.
export function playerReveal(
  reveal: CustomReveal | undefined,
  hint: string,
  solution: readonly Part[],
  wires: readonly ReferenceWire[] = [],
): PlayerReveal {
  if (!reveal) return {};
  const ids = new Map(solution.map((part, index) => [part.id, 'player-' + index]));
  const parts = solution.map((part) => ({ ...copyPart(part), id: ids.get(part.id)! }));
  const solutionWires = wires.map((wire) => copyWire(wire).map((id, i) => (i < 2 ? (ids.get(id) ?? id) : id)));
  const shared = { solution: parts, ...(wires.length ? { solutionWires: solutionWires as ReferenceWire[] } : {}) };
  return { ...(hint ? { hint } : {}), ...(reveal === 'solution' ? shared : {}) };
}

const playerPart = (part: Part, index: number) =>
  part.id === 'player-' + index && !hasMechanicalSettings(part) && matchesMissionValue(part, copyPart(part));

// Shape checks only; the server replays a shared solution before it publishes the revision.
export function decodePlayerReveal(value: unknown, budget: number): PlayerReveal {
  if (!isMissionRecord(value)) throw objectiveError('invalid');
  const { hint, solution, solutionWires } = value;
  if (hint !== undefined && (typeof hint !== 'string' || !hint || customMissionText(hint, 200) !== hint))
    throw objectiveError('invalid');
  const shown = hint === undefined ? {} : { hint };
  if (solution === undefined) return shown;
  const parts = { parts: solution, links: [] };
  if (!Array.isArray(solution) || !solution.length || solution.length > budget || !isBlueprint(parts))
    throw objectiveError('invalid');
  if (!parts.parts.every(playerPart)) throw objectiveError('invalid');
  const shared = { ...shown, solution: parts.parts.map(copyPart) };
  if (solutionWires === undefined) return shared;
  if (!isWireShape(solutionWires) || !solutionWires.length) throw objectiveError('invalid');
  return { ...shared, solutionWires: solutionWires.map(copyWire) };
}
