import type { PartSpec } from '../shared/machine-materials.ts';

export function pivotDescription(spec: PartSpec) {
  if (spec.ratchet)
    return 'Counterclockwise ratchet · ' + Math.round((spec.ratchet * 180) / Math.PI) + '° tooth spacing';
  if (spec.pivotOffset !== undefined || spec.pivotTravel) {
    const limit = spec.pivotLimit ?? 1.25;
    const { min, max } = spec.pivotTravel ?? { min: -limit, max: limit };
    const degrees = (angle: number) => Math.round((angle * 180) / Math.PI);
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
