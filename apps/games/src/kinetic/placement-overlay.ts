import type { EditorState } from './state.ts';
import { PARTS } from '../shared/machine.ts';
import { shape } from './shape.ts';
import { paintSnap } from './snap-overlay.ts';
import { placementDescription, placementPreview } from './placement-preview.ts';
import { visibleSceneCentre } from './visible-scene-centre.ts';
import { readSaveStatus } from './save-status-state.ts';
import { sceneBounds } from './viewport-fit.ts';

export function paintPlacementPreview(s: EditorState) {
  if (!s.placement || s.running || s.pan || s.turning || s.touch.consumed) return;
  const preview = placementPreview(s, s.ghost ?? visibleSceneCentre(s), readSaveStatus(s));
  if (!preview.part || !preview.finite) return;
  const { part, valid } = preview;
  const definition = PARTS[part.kind];
  const color = valid ? '#a9f3ba' : '#ffd39b';
  const description = placementDescription(s);
  shape(s, part, valid ? 0.55 : 0.35);
  s.g.save();
  s.g.translate(part.x, part.y);
  s.g.rotate(part.a);
  s.g.strokeStyle = color;
  s.g.lineWidth = 2 / s.scale;
  s.g.setLineDash(valid ? [6 / s.scale, 4 / s.scale] : [2 / s.scale, 3 / s.scale]);
  s.g.strokeRect(-definition.w / 2 - 4, -definition.h / 2 - 4, definition.w + 8, definition.h + 8);
  s.g.restore();
  const bounds = sceneBounds([part], [], s.orbit ? s : undefined);
  const screen = {
    left: bounds.left * s.scale + s.ox,
    right: bounds.right * s.scale + s.ox,
    top: bounds.top * s.scale + s.oy,
    bottom: bounds.bottom * s.scale + s.oy,
  };
  if (screen.right >= 0 && screen.left <= s.width && screen.bottom >= 0 && screen.top <= s.height) {
    s.g.save();
    s.g.setTransform(s.board.width / s.width, 0, 0, s.board.height / s.height, 0, 0);
    s.g.font = '12px system-ui';
    s.g.textBaseline = 'top';
    const lines = [valid ? '✓ Ready' : '× Cannot place', `${description.size} · ${description.angle}`];
    const width = Math.max(...lines.map((line) => s.g.measureText(line).width)) + 10;
    const left = Math.max(4, Math.min(s.width - width - 4, (screen.left + screen.right - width) / 2));
    const top = Math.max(4, Math.min(s.height - 44, screen.top >= 48 ? screen.top - 44 : screen.bottom + 8));
    s.g.fillStyle = '#111e2c';
    s.g.fillRect(left, top, width, 38);
    s.g.fillStyle = color;
    lines.forEach((line, index) => s.g.fillText(line, left + 5, top + 4 + 16 * index));
    s.g.restore();
  }
  if (valid && preview.snap) paintSnap(s, preview.snap);
}
