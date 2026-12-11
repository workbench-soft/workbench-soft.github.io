import type { Level } from '../shared/machine-level-types.ts';
import { objectiveCopy } from './objective-copy.ts';
import { fill } from './i18n/define.ts';
import { partName } from './part-name.ts';

export function objectivePartName(level: Level, id: string): string {
  const part = level.parts.find((item) => item.id === id);
  if (part) {
    const peers = level.parts.filter((item) => item.kind === part.kind);
    return partName(part.kind) + (peers.length > 1 ? ' ' + (peers.indexOf(part) + 1) : '');
  }
  const t = objectiveCopy();
  const role = level.evidenceRoles?.find((item) => item.id === id);
  if (!role) return t.requiredComponent;
  const zone = role.zone;
  const name = partName(role.kind);
  return zone ? fill(t.inZone, { name, x: zone.x, y: zone.y, r: zone.radius }) : name;
}
