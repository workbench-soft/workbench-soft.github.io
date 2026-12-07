import { isPart, MAX_PART_ANGLE, WORLD, type Part } from '../shared/machine.ts';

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

function decimalNumber(value: string) {
  const text = value.trim();
  if (!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i.test(text)) return NaN;
  return Number(text.replace(',', '.'));
}

export function poseFieldError(value: string, index: number) {
  const number = decimalNumber(value);
  if (!Number.isFinite(number)) return 'Enter a finite number using a decimal point or comma.';
  if (index < 2 && Math.abs(number) > WORLD) return `Use a coordinate from -${WORLD} to ${WORLD} px.`;
  if (index === 2 && Math.abs((number * Math.PI) / 180) > MAX_PART_ANGLE)
    return 'Rotation is outside the supported range.';
  return '';
}

export function parsePose(part: Part, values: PoseValues, changed: PoseChanges = [true, true, true]): Part | undefined {
  if (values.some((value, index) => changed[index] && poseFieldError(value, index))) return;
  const [x, y, degrees] = values.map(decimalNumber);
  const next = {
    ...part,
    x: changed[0] ? x : part.x,
    y: changed[1] ? y : part.y,
    a: changed[2] ? (degrees * Math.PI) / 180 : part.a,
  };
  return isPart(next) ? next : undefined;
}
