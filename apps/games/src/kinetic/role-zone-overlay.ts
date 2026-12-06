import type { EditorState } from './state.ts';
import { PARTS } from '../shared/machine.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { inRoleZone } from '../shared/machine-role-placement.ts';

export function paintRoleZones(s: EditorState) {
  if (s.phase !== 'edit' || s.running) return;
  const roles = getLevel(s.level)?.evidenceRoles ?? [];
  for (const role of roles) {
    const zone = role.zone;
    if (!zone) continue;
    const count = s.design.parts.filter(
      (part) => part.kind === role.kind && !part.id.startsWith('challenge-') && inRoleZone(part, zone),
    ).length;
    const g = s.g;
    g.save();
    g.strokeStyle = count === 1 ? '#a9f3ba' : count > 1 ? '#ffb36b' : '#9bd9ff';
    g.fillStyle = count === 1 ? '#a9f3ba18' : '#9bd9ff18';
    g.lineWidth = 2 / s.scale;
    g.setLineDash([5 / s.scale, 4 / s.scale]);
    g.beginPath();
    g.arc(zone.x, zone.y, zone.radius, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = g.strokeStyle;
    g.font = 'bold 12px system-ui';
    g.textAlign = 'center';
    g.fillText(PARTS[role.kind].name + ' ' + count + '/1', zone.x, zone.y - zone.radius - 8);
    g.restore();
  }
}
