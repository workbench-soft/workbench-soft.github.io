import { PARTS } from '../shared/machine.ts';
import type { Level } from '../shared/machine-level-types.ts';

export function objectivePartName(level: Level, id: string): string {
  const part = level.parts.find((item) => item.id === id);
  if (part) {
    const peers = level.parts.filter((item) => item.kind === part.kind);
    return PARTS[part.kind].name + (peers.length > 1 ? ' ' + (peers.indexOf(part) + 1) : '');
  }
  const role = level.evidenceRoles?.find((item) => item.id === id);
  if (!role) return 'required component';
  const zone = role.zone;
  return (
    PARTS[role.kind].name +
    (zone ? ' in the zone at (' + zone.x + ', ' + zone.y + '), radius ' + zone.radius + ' px' : '')
  );
}
