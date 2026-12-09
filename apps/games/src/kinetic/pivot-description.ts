import type { PartSpec } from '../shared/machine-materials.ts';

const degrees = (angle: number) => Math.round((angle * 180) / Math.PI);

export function pivotDescription(spec: PartSpec) {
  if (spec.rockAngle !== undefined) return 'Rocker switch · HIGH above ' + degrees(spec.rockAngle) + '°';
  if (spec.ratchet) return 'Counterclockwise ratchet · ' + degrees(spec.ratchet) + '° tooth spacing';
  if (spec.pivotOffset !== undefined || spec.pivotTravel) {
    const limit = spec.pivotLimit ?? 1.25;
    const { min, max } = spec.pivotTravel ?? { min: -limit, max: limit };
    return (
      'Pivot · ' +
      degrees(min) +
      '° to ' +
      degrees(max) +
      '°' +
      (spec.massOffsetX === undefined ? '' : ' · ballast marked')
    );
  }
}
