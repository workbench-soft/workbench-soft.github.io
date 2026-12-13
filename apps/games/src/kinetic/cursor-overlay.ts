import type { EditorState } from './state.ts';
import { workshopActionsCopy } from './workshop-actions-copy.ts';
import { fill } from './i18n/define.ts';

export function paintCursors(s: EditorState) {
  const builder = workshopActionsCopy().builder;
  for (const [id, p] of s.cursors) {
    s.g.fillStyle = 'hsl(' + (parseInt(id.slice(0, 4), 16) % 360) + ' 85% 70%)';
    s.g.beginPath();
    s.g.moveTo(p.x, p.y);
    s.g.lineTo(p.x + 11 / s.scale, p.y + 24 / s.scale);
    s.g.lineTo(p.x + 17 / s.scale, p.y + 13 / s.scale);
    s.g.fill();
    s.g.font = 11 / s.scale + 'px system-ui';
    s.g.fillText(fill(builder, { id: id.slice(0, 4) }), p.x + 21 / s.scale, p.y + 15 / s.scale);
  }
}
