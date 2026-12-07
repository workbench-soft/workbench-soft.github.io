import type { AdvancedControls, CurvePoint, Levels } from './color-correction-advanced-types.js';
import { clamp } from './color-correction-space.js';

export function evaluateCurve(points: readonly CurvePoint[], value: number): number {
  const x = clamp(value, 0, 1);
  let right = 1;
  while (right < points.length - 1 && x > points[right].x) right++;
  const start = points[right - 1],
    end = points[right];
  return start.y + ((x - start.x) / (end.x - start.x)) * (end.y - start.y);
}

export function evaluateLevels(levels: Levels, value: number): number {
  const normalized = clamp((value - levels.inputBlack) / (levels.inputWhite - levels.inputBlack), 0, 1);
  return levels.outputBlack + normalized ** (1 / levels.gamma) * (levels.outputWhite - levels.outputBlack);
}

const identity = (points: readonly CurvePoint[]) => points.every((point) => point.x === point.y);

function compileCurve(points: readonly CurvePoint[]) {
  if (identity(points)) return undefined;
  return (value: number) => evaluateCurve(points, value);
}

export function compileTonalTools(advanced: AdvancedControls) {
  const { levels, curves } = advanced;
  const useLevels =
    levels.inputBlack !== 0 ||
    levels.inputWhite !== 1 ||
    levels.gamma !== 1 ||
    levels.outputBlack !== 0 ||
    levels.outputWhite !== 1;
  const master = compileCurve(curves.master);
  const channels = [compileCurve(curves.red), compileCurve(curves.green), compileCurve(curves.blue)];
  if (!useLevels && !master && channels.every((channel) => !channel)) return undefined;
  return (rgb: Float64Array) => {
    for (let i = 0; i < 3; i++) {
      let value = rgb[i];
      if (useLevels) value = evaluateLevels(levels, value);
      if (master) value = master(value);
      const channel = channels[i];
      if (channel) value = channel(value);
      rgb[i] = value;
    }
  };
}
