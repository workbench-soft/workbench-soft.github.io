import type { Level } from '../shared/machine-level-types.ts';
import { resolveTerrain } from '../shared/machine-terrain-resolve.ts';
import { fill } from './i18n/define.ts';
import { socketKinds } from './terrain-reason.ts';
import { terrainCopy } from './terrain-copy.ts';

// The walls, niches and rules of a walled mission in words, for the objective
// panel and screen readers. Empty for missions without terrain.
export function terrainSummary(level: Level, levelIndex: number, locale?: string): string[] {
  const terrain = resolveTerrain(level);
  const copy = terrainCopy(locale);
  const lines: string[] = [];
  const walls = terrain.terrain.filter((piece) => !piece.id.startsWith('hole-'));
  if (walls.some((piece) => !piece.door)) lines.push(copy.summaryWalls);
  if (terrain.sockets.length) {
    const kinds = socketKinds(
      levelIndex,
      locale,
      terrain.sockets.flatMap((socket) => socket.accepts),
    );
    lines.push(fill(copy.summaryNiches, { n: String(terrain.sockets.length), kinds }));
  }
  if (level.buildOnlyInZones || terrain.zones.some((zone) => zone.kind === 'buildOnly')) lines.push(copy.buildOnly);
  if (level.mustUseAll) lines.push(copy.summaryAll);
  if (level.adjustable?.length) lines.push(copy.summaryAdjust);
  if (walls.some((piece) => piece.door)) lines.push(copy.summaryDoors);
  if (terrain.zones.some((zone) => zone.kind === 'hazard')) lines.push(copy.summaryHazard);
  const gates = terrain.zones.filter((zone) => zone.kind === 'gate').length;
  if (gates) lines.push(fill(copy.summaryGates, { n: String(gates) }));
  if (level.goals.some((goal) => goal.kind === 'hole')) lines.push(copy.summarySink);
  return lines;
}
