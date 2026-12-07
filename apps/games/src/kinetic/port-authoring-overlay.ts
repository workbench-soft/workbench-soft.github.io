import type { EditorState } from './state.ts';
import { portPreview } from './port-authoring-preview.ts';
import { portUnavailable } from './port-authoring-availability.ts';
import { readSaveStatus } from './save-status-state.ts';
import { paintConnectionTargets } from './connection-target-markers.ts';

export function paintPortPreview(s: EditorState) {
  if (s.drag || !s.firstLink || portUnavailable(s, readSaveStatus(s))) return;
  const preview = portPreview(s);
  if (!preview) return;
  const g = s.g,
    unit = 1 / s.scale;
  g.save();
  g.lineWidth = 2 * unit;
  g.setLineDash([]);
  paintConnectionTargets(s);
  g.strokeStyle = '#101820';
  g.lineWidth = 5 * unit;
  g.strokeRect(preview.source.x - 7 * unit, preview.source.y - 7 * unit, 14 * unit, 14 * unit);
  g.strokeStyle = '#ffdc9b';
  g.lineWidth = 2 * unit;
  g.strokeRect(preview.source.x - 7 * unit, preview.source.y - 7 * unit, 14 * unit, 14 * unit);
  if (preview.line) {
    const { from, to, valid, directed, fromLabel, toLabel } = preview.line;
    g.strokeStyle = valid ? '#a9f3ba' : '#ffdc9b';
    g.setLineDash((valid ? [7, 3] : [2, 4]).map((length) => length * unit));
    g.beginPath();
    g.moveTo(from.x, from.y);
    g.lineTo(to.x, to.y);
    g.stroke();
    g.setLineDash([]);
    if (directed) {
      g.save();
      g.translate((from.x + to.x) / 2, (from.y + to.y) / 2);
      g.rotate(Math.atan2(to.y - from.y, to.x - from.x));
      g.beginPath();
      g.moveTo(-6 * unit, -5 * unit);
      g.lineTo(6 * unit, 0);
      g.lineTo(-6 * unit, 5 * unit);
      g.stroke();
      g.restore();
    }
    g.font = 'bold ' + 11 * unit + 'px system-ui';
    g.textAlign = 'center';
    for (const [point, label] of [
      [from, fromLabel],
      [to, toLabel],
    ] as const) {
      const width = g.measureText(label).width + 8 * unit;
      g.fillStyle = '#101820';
      g.fillRect(point.x - width / 2, point.y - 29 * unit, width, 16 * unit);
      g.fillStyle = '#fff2c4';
      g.fillText(label, point.x, point.y - 17 * unit);
    }
  }
  g.restore();
}
