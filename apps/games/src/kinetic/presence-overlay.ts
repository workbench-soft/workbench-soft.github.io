import type { EditorState } from './state.ts';
import { PARTS } from '../shared/machine.ts';
import { PRESENCE_COLOURS, PRESENCE_SHAPES } from '../shared/machine-presence.ts';
import { activeRemotePresence, type RemotePresence } from './presence-model.ts';
import { presenceCopy } from './presence-copy.ts';

export const presenceColour = (index: number) =>
  'hsl(' + Math.round((index * 360) / PRESENCE_COLOURS + 20) + ' 85% 62%)';

// Circle, square, triangle, diamond: the badge shape differs by seat, not only the colour.
function badgePath(g: CanvasRenderingContext2D, shape: number, r: number) {
  g.beginPath();
  if (shape === 0) g.arc(0, 0, r, 0, Math.PI * 2);
  else if (shape === 1) g.rect(-r, -r, r * 2, r * 2);
  else if (shape === 2) {
    g.moveTo(0, -r * 1.2);
    g.lineTo(r * 1.1, r * 0.8);
    g.lineTo(-r * 1.1, r * 0.8);
  } else {
    g.moveTo(0, -r * 1.25);
    g.lineTo(r * 1.25, 0);
    g.lineTo(0, r * 1.25);
    g.lineTo(-r * 1.25, 0);
  }
  g.closePath();
}

function paintClaim(s: EditorState, entry: RemotePresence, id: string, name: string) {
  const part = s.current.get(id);
  if (!part) return;
  const d = PARTS[part.kind];
  const g = s.g;
  const unit = 1 / s.scale;
  const colour = presenceColour(entry.colorIndex);
  g.save();
  g.translate(part.x, part.y);
  g.rotate(part.a);
  g.strokeStyle = colour;
  g.lineWidth = (entry.dragging === id ? 3 : 2) * unit;
  g.setLineDash(entry.dragging === id ? [] : [7 * unit, 4 * unit]);
  g.strokeRect(-d.w / 2 - 8, -d.h / 2 - 8, d.w + 16, d.h + 16);
  g.rotate(-part.a);
  g.translate(d.w / 2 + 8, -d.h / 2 - 8);
  badgePath(g, (entry.label - 1) % PRESENCE_SHAPES, 9 * unit);
  g.fillStyle = colour;
  g.fill();
  g.fillStyle = '#10131a';
  g.font = 'bold ' + 8 * unit + 'px system-ui';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(entry.code, 0, 0);
  g.fillStyle = colour;
  g.textAlign = 'left';
  g.font = 11 * unit + 'px system-ui';
  g.fillText(name, 14 * unit, 0);
  g.restore();
}

export function paintPresence(s: EditorState, now = Date.now()) {
  const copy = presenceCopy();
  for (const entry of activeRemotePresence(s, now)) {
    const name = copy.player(entry.label);
    const ids = new Set(entry.selected);
    if (entry.dragging) ids.add(entry.dragging);
    for (const id of ids) paintClaim(s, entry, id, name);
  }
}
