import type { EditorState } from './state.ts';
import { paintConnections } from './wire-overlay.ts';
import { paintSlideTracks } from './slide-overlay.ts';
import { paintFieldRange } from './field-range.ts';
import { shape } from './shape.ts';
import { paintOverlapWarnings } from './overlap-overlay.ts';
import { placementSnap } from './placement-snap.ts';
import { paintSnap } from './snap-overlay.ts';
import { isSelected } from './selection-state.ts';
import { paintCursors } from './cursor-overlay.ts';
import { paintPresence } from './presence-overlay.ts';
import { paintPlacementPreview } from './placement-overlay.ts';
import { paintPortPreview } from './port-authoring-overlay.ts';
import { paintWorldLimit } from './offscreen-overlay.ts';
import { paintLocked } from './locked-overlay.ts';
import { paintAcceleratedLabel } from './accelerated-labels.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';
import { paintFireOverlay } from './fire-overlay.ts';
import { paintLightOverlay } from './light-overlay.ts';
import { paintAirOverlay } from './air-overlay.ts';

export { paintGoals } from './goal-overlay.ts';

export function paintParts(s: EditorState, accelerated: boolean) {
  paintWorldLimit(s);
  paintSlideTracks(s);
  paintConnections(s);
  for (const p of s.current.values()) {
    const d = shapedSpec(p);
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
      paintAcceleratedLabel(s.g, p);
      if (isSelected(s, p.id) || p.id === s.firstLink) {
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
  paintFireOverlay(s);
  paintLightOverlay(s);
  paintAirOverlay(s);
  paintLocked(s);
  paintOverlapWarnings(s);
  const dragged = s.drag && s.current.get(s.drag.id);
  if (dragged) paintSnap(s, placementSnap(s, dragged));
  paintPlacementPreview(s);
  paintPresence(s);
  paintCursors(s);
  paintPortPreview(s);
}
