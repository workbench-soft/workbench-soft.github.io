import type { Blueprint, Kind } from './machine.ts';
import { getLevel, locked, usedParts } from './machine-levels.ts';
import { resolveTerrain } from './machine-terrain-resolve.ts';
import { seatedSocket } from './machine-terrain-placement.ts';

// Codes the client turns into translated text: `terrain-unused:<count>` and
// `terrain-socket-empty`. The server sends the same codes in its notice.
export const UNUSED_PREFIX = 'terrain-unused:';
export const SOCKET_EMPTY = 'terrain-socket-empty';

export function unusedParts(design: Blueprint, levelIndex: number): number {
  const level = getLevel(levelIndex);
  if (!level?.mustUseAll) return 0;
  const stock = level.inventory
    ? Object.values(level.inventory).reduce((sum: number, count) => sum + (count ?? 0), 0)
    : level.budget;
  return Math.max(0, Math.min(stock, level.budget) - usedParts(design.parts));
}

export function terrainRunIssue(design: Blueprint, levelIndex: number): string | undefined {
  const level = getLevel(levelIndex);
  if (!level || levelIndex === -1) return undefined;
  const left = unusedParts(design, levelIndex);
  if (left > 0) return UNUSED_PREFIX + left;
  const required = resolveTerrain(level).sockets.filter((socket) => socket.required);
  if (!required.length) return undefined;
  const seated = new Set(
    design.parts
      .filter((part) => !locked(part.id) && required.some((s) => s.accepts.includes(part.kind as Kind)))
      .map((part) => seatedSocket(level, part)?.id),
  );
  return required.every((socket) => seated.has(socket.id)) ? undefined : SOCKET_EMPTY;
}
