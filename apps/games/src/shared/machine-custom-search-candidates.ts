import type { Kind, Part } from './machine.ts';
import { withinCustomBuildArea } from './machine-custom-build-area.ts';
import type { PlayerChallenge } from './machine-custom-player.ts';

const supportKinds = new Set<Kind>(['beam', 'shortBeam', 'longBeam', 'ramp', 'rail', 'timber', 'grip', 'ice']);
const offsets = [
  [24, 0],
  [-24, 0],
  [0, 24],
  [0, -24],
  [24, 24],
  [-24, 24],
  [24, -24],
  [-24, -24],
] as const;
export const CUSTOM_SEARCH_LIMIT = offsets.length;
export const CUSTOM_SEARCH_STARTING_LIMIT = 12;

export function supportsCustomSearch(challenge: PlayerChallenge, placed: readonly Part[]) {
  return (
    challenge.level.parts.length <= CUSTOM_SEARCH_STARTING_LIMIT &&
    placed.length === 1 &&
    supportKinds.has(placed[0].kind)
  );
}

// Deliberately local: no reference solution, new stock, angle or starting-part edits.
export function customSearchCandidates(challenge: PlayerChallenge, placed: readonly Part[]): Part[] {
  if (!supportsCustomSearch(challenge, placed)) return [];
  const part = placed[0];
  return offsets
    .map(([dx, dy]) => ({ ...part, x: part.x + dx, y: part.y + dy }))
    .filter((candidate) => withinCustomBuildArea(challenge.buildArea, candidate));
}
