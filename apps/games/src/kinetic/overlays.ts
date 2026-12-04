import type { EditorState } from './state.ts';
import { PARTS } from '../shared/machine.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { paintConnections } from './wire-overlay.ts';
import { paintSlideTracks } from './slide-overlay.ts';
import { paintFieldRange } from './field-range.ts';
import { shape } from './shape.ts';
import { paintOverlapWarnings } from './overlap-overlay.ts';
import { defaultOrientation } from '../shared/machine-mechanism-actions.ts';
import { placementSnap } from './placement-snap.ts';
import { paintSnap } from './snap-overlay.ts';

export function paintGoals(s: EditorState) {
  const mission = getLevel(s.level);
  if (mission?.inventory) {
    s.g.fillStyle = '#ffdc9b';
    s.g.font = 'bold 12px system-ui';
    for (const source of mission.parts.filter((p) => p.id.startsWith('challenge-ball'))) {
      s.g.fillText('A / START', source.x - 30, source.y - 35);
    }
  }
  for (const [i, goal] of (mission?.goals ?? []).entries()) {
    s.g.save();
    const complete = s.won || s.goalProgress.includes(i);
    s.g.strokeStyle = complete ? '#e8ffbc' : '#a9f3ba';
    s.g.fillStyle = complete ? '#e8ffbc55' : '#a9f3ba22';
    s.g.lineWidth = 2;
    s.g.setLineDash([5, 4]);
    s.g.beginPath();
    s.g.roundRect(goal.x - 46, goal.y - 29, 92, 58, 10);
    s.g.fill();
    s.g.stroke();
    s.g.setLineDash([]);
    s.g.font = '11px system-ui';
    s.g.fillStyle = '#a9f3ba';
    s.g.fillText(
      complete
        ? 'COMPLETE'
        : goal.kind === 'topple'
          ? 'TOPPLE'
          : goal.kind === 'spin'
            ? 'DRIVE RECEIVER'
            : goal.kind === 'stop'
              ? 'STOP RECEIVER'
              : 'B / RECEIVER',
      goal.x - 30,
      goal.y - 36,
    );
    s.g.restore();
  }
}

export function paintParts(s: EditorState, accelerated: boolean) {
  paintSlideTracks(s);
  paintConnections(s);
  for (const p of s.current.values()) {
    const d = PARTS[p.kind];
    const r = Math.hypot(d.w, d.h) / 2;
    if (
      !s.orbit &&
      (p.x * s.scale + s.ox + r * s.scale < 0 ||
        p.y * s.scale + s.oy + r * s.scale < 0 ||
        p.x * s.scale + s.ox - r * s.scale > s.width ||
        p.y * s.scale + s.oy - r * s.scale > s.height)
    )
      continue;
    if (accelerated) {
      if (p.id === s.selected || p.id === s.firstLink) {
        s.g.save();
        s.g.translate(p.x, p.y);
        s.g.rotate(p.a);
        s.g.strokeStyle = '#a9f3ba';
        s.g.lineWidth = 2 / s.scale;
        s.g.setLineDash([4 / s.scale, 4 / s.scale]);
        s.g.strokeRect(-d.w / 2 - 5, -d.h / 2 - 5, d.w + 10, d.h + 10);
        if (p.id === s.selected) paintFieldRange(s.g, p.kind);
        s.g.restore();
      }
    } else shape(s, p);
  }
  paintOverlapWarnings(s);
  const dragged = s.drag && s.current.get(s.drag.id);
  if (dragged) paintSnap(s, placementSnap(s, dragged));
  if (s.ghost && s.placement && !s.running) {
    const preview = { id: '', kind: s.placement, ...s.ghost, a: defaultOrientation(s.placement) };
    const position = placementSnap(s, preview);
    shape(s, { ...preview, x: position.x, y: position.y }, 0.55);
    paintSnap(s, position);
  }
  for (const [id, p] of s.cursors) {
    s.g.fillStyle = 'hsl(' + (parseInt(id.slice(0, 4), 16) % 360) + ' 85% 70%)';
    s.g.beginPath();
    s.g.moveTo(p.x, p.y);
    s.g.lineTo(p.x + 11 / s.scale, p.y + 24 / s.scale);
    s.g.lineTo(p.x + 17 / s.scale, p.y + 13 / s.scale);
    s.g.fill();
    s.g.font = 11 / s.scale + 'px system-ui';
    s.g.fillText('Builder ' + id.slice(0, 4), p.x + 21 / s.scale, p.y + 15 / s.scale);
  }
}
