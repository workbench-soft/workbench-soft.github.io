import type { Kind } from '../shared/machine.ts';
import { fieldProfile } from '../shared/machine-field-force.ts';
import { fill } from './i18n/define.ts';
import { fieldDescriptionCopy } from './field-description-copy.ts';
import { partName } from './part-name.ts';

// Inspector movement line for magnets and blowers, split from selection-model.ts.
export function fieldDescription(kind: Kind): string | undefined {
  const field = fieldProfile(kind);
  if (!field) return;
  const t = fieldDescriptionCopy();
  const range = fill(t.range, { n: field.range * 40 });
  const strength = fill(field.legacy ? t.acceleration : t.force, { n: field.strength });
  const mode =
    field.kind === 'magnet'
      ? fill(field.polarity === 'repel' ? t.repel : t.magnet, {
          materials: field.materials?.map((material) => partName(material)).join(', ') ?? '',
        })
      : fill(t.blower, { deg: Math.round((Math.acos(field.cone) * 360) / Math.PI) });
  return [mode, range, strength].join(' · ');
}
