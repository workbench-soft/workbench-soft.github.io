import type { Goal } from '../machine-level-types.ts';
import type { TerrainMaterial, TerrainPiece, TunnelPreset } from '../machine-terrain-types.ts';
import type { Kind, Part } from '../machine.ts';

// Shared shapes of the W17 walled chapter. Each sink is a floor that stops at
// the cup and, unless the mission asks the player for one, a backstop wall.
export const box = (id: string, x: number, y: number, w: number, h: number, material: TerrainMaterial = 'stone') =>
  ({ id, shape: 'box', material, x, y, size: { w, h } }) as TerrainPiece;

export function sinkFloor(hx: number, y: number, from = 0, backstop = true): TerrainPiece[] {
  const left = hx - 38;
  const floor = box('floor', (from + left) / 2, y + 10, left - from, 20);
  return backstop ? [floor, box('backstop', hx + 49, y - 40, 22, 160, 'wood')] : [floor];
}

export function sinkFloorLeft(hx: number, y: number, to = 960): TerrainPiece[] {
  const right = hx + 38;
  return [box('floor', (right + to) / 2, y + 10, to - right, 20), box('backstop', hx - 49, y - 40, 22, 160, 'wood')];
}

const pipe = (path: TunnelPreset['path']): TunnelPreset => ({ id: 'pipe', path, inner: { w: 60, h: 64 }, wall: 14 });
export const BENT_PIPE = pipe([
  { x: 40, y: 90 },
  { x: 380, y: 180 },
  { x: 380, y: 300 },
]);
export const MIRRORED_PIPE = pipe([
  { x: 920, y: 90 },
  { x: 580, y: 180 },
  { x: 580, y: 300 },
]);

export const ball = (x: number, y: number): Part => ({ id: 'challenge-ball', kind: 'ball', x, y, a: 0 });
export const sink = (x: number, y: number): Goal => ({ id: 'challenge-ball', kind: 'hole', x, y });
export const piece = (id: string, kind: Kind, x: number, y: number, a = 0): Part => ({ id, kind, x, y, a });
