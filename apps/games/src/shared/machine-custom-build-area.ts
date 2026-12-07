import { WORLD } from './machine.ts';
import { isMissionRecord, matchesMissionValue } from './machine-custom-canonical.ts';

export type CustomBuildArea = { minX: number; minY: number; maxX: number; maxY: number };
export const FULL_BUILD_AREA: Readonly<CustomBuildArea> = {
  minX: -WORLD,
  minY: -WORLD,
  maxX: WORLD,
  maxY: WORLD,
};
const coordinate = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= WORLD;

export function isCustomBuildArea(value: unknown): value is CustomBuildArea {
  if (!isMissionRecord(value)) return false;
  const { minX, minY, maxX, maxY } = value;
  return (
    Object.keys(value).length === 4 &&
    coordinate(minX) &&
    coordinate(minY) &&
    coordinate(maxX) &&
    coordinate(maxY) &&
    minX < maxX &&
    minY < maxY
  );
}

// Unrestricted legacy missions omit this field.
export function customBuildArea(value: unknown): CustomBuildArea | undefined {
  if (value === undefined) return;
  if (!isCustomBuildArea(value)) throw Error('Enter a valid construction area within the workshop bounds.');
  if (matchesMissionValue(value, FULL_BUILD_AREA)) return;
  const { minX, minY, maxX, maxY } = value;
  return { minX, minY, maxX, maxY };
}

type Position = { x: number; y: number };
export function withinCustomBuildArea(area: CustomBuildArea | undefined, point: Position) {
  const { minX, minY, maxX, maxY } = area ?? FULL_BUILD_AREA;
  return point.x >= minX && point.x <= maxX && point.y >= minY && point.y <= maxY;
}

export function requireCustomBuildPositions(area: CustomBuildArea | undefined, parts: readonly Position[]) {
  if (parts.some((part) => !withinCustomBuildArea(area, part)))
    throw Error('Place added part centres inside the construction area.');
}

export function suggestedCustomBuildArea(parts: readonly Position[]): CustomBuildArea {
  if (!parts.length) return { minX: 0, minY: 0, maxX: 960, maxY: 620 };
  return {
    minX: Math.max(-WORLD, Math.min(...parts.map((p) => p.x)) - 48),
    minY: Math.max(-WORLD, Math.min(...parts.map((p) => p.y)) - 48),
    maxX: Math.min(WORLD, Math.max(...parts.map((p) => p.x)) + 48),
    maxY: Math.min(WORLD, Math.max(...parts.map((p) => p.y)) + 48),
  };
}
