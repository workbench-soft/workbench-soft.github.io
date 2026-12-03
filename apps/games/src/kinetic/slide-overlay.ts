import { PARTS } from '../shared/machine.ts';
import type { EditorState } from './state.ts';

export function paintSlideTracks(s: EditorState) {
  const g = s.g;
  g.save();
  g.strokeStyle = '#718ea4';
  g.lineWidth = 2 / s.scale;
  g.setLineDash([5 / s.scale, 3 / s.scale]);
  for (const p of s.design.parts) {
    const slide = PARTS[p.kind].slide;
    if (!slide) continue;
    const x = p.x + Math.cos(p.a) * slide.travel;
    const y = p.y + Math.sin(p.a) * slide.travel;
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.lineTo(x, y);
    g.stroke();
    g.strokeRect(x - 3, y - 3, 6, 6);
  }
  g.restore();
}
