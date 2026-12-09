import { PARTS, type Kind } from '../shared/machine.ts';
import { fieldProfile } from '../shared/machine-field-force.ts';

// Inspector movement line for magnets and blowers, split from selection-model.ts.
export function fieldDescription(kind: Kind): string | undefined {
  const field = fieldProfile(kind);
  if (!field) return;
  const range = field.range * 40 + ' px range';
  const strength = field.strength + (field.legacy ? ' m/s² max acceleration' : ' N max force');
  const mode =
    field.kind === 'magnet'
      ? (field.polarity === 'repel' ? 'Repelling magnet · ' : 'Magnet · ') +
        field.materials?.map((material) => PARTS[material].name).join(', ')
      : 'Blower · ' + Math.round((Math.acos(field.cone) * 360) / Math.PI) + '° cone';
  return [mode, range, strength].join(' · ');
}
