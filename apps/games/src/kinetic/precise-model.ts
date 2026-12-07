import type { Part } from '../shared/machine.ts';
import { precisePose } from '../shared/machine-precision.ts';

export type PoseValues = [string, string, string];
export type PoseChanges = [boolean, boolean, boolean];
export type PoseSnapshot = { key: string; values: PoseValues };

const round = (n: number) => String(Math.round(n * 1000) / 1000);

export function poseSnapshot(part?: Part): PoseSnapshot {
  if (!part) return { key: '', values: ['', '', ''] };
  return {
    key: JSON.stringify([part.id, part.x, part.y, part.a]),
    values: [round(part.x), round(part.y), round((part.a * 180) / Math.PI)],
  };
}

export function parsePose(part: Part, values: PoseValues, changed: PoseChanges = [true, true, true]): Part | undefined {
  if (values.some((value) => !value.trim())) return undefined;
  const [x, y, degrees] = values.map(Number);
  const next = precisePose(part, x, y, degrees);
  if (!next) return;
  return { ...next, x: changed[0] ? next.x : part.x, y: changed[1] ? next.y : part.y, a: changed[2] ? next.a : part.a };
}
