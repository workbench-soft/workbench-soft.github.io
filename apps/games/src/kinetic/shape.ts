import type { PartRenderContext } from './render-context.ts';
import { PARTS, type Part } from '../shared/machine.ts';
import { projection } from './camera.ts';
import { mechanismDetail } from './mechanism-detail.ts';
import { isSelected } from './selection-state.ts';

export function shape(s: PartRenderContext, p: Part, alpha = 1) {
  const d = PARTS[p.kind];
  s.g.save();
  s.g.translate(p.x, p.y);
  s.g.rotate(p.a);
  s.g.globalAlpha = alpha;
  if (s.orbit) {
    // Extruded sides follow the camera's projected depth axis.
    const m = projection(s.yaw, s.pitch);
    const dx = (m.zx / m.a) * 13;
    const dy = ((m.zy - (m.b * m.zx) / m.a) / m.d) * 13;
    const c = Math.cos(p.a);
    const sine = Math.sin(p.a);
    for (let i = 4; i > 0; i--) {
      s.g.save();
      s.g.translate(((dx * c + dy * sine) * i) / 4, ((-dx * sine + dy * c) * i) / 4);
      s.g.fillStyle = '#101722';
      s.g.beginPath();
      if (d.round) s.g.arc(0, 0, d.w / 2, 0, Math.PI * 2);
      else s.g.roundRect(-d.w / 2, -d.h / 2, d.w, d.h, 3);
      s.g.fill();
      s.g.restore();
    }
  }
  const material = s.g.createLinearGradient(-d.w / 2, -d.h / 2, d.w / 2, d.h / 2);
  material.addColorStop(0, '#e7f0fc');
  material.addColorStop(0.22, p.id.startsWith('challenge-receiver') ? '#a9f3ba' : d.color);
  material.addColorStop(0.8, p.id.startsWith('challenge-receiver') ? '#68dca0' : d.color);
  material.addColorStop(1, '#536273');
  s.g.fillStyle = material;
  s.g.strokeStyle = '#0c1420';
  s.g.lineWidth = 2;
  s.g.beginPath();
  if (d.round) s.g.arc(0, 0, d.w / 2, 0, Math.PI * 2);
  else s.g.roundRect(-d.w / 2, -d.h / 2, d.w, d.h, 3);
  s.g.fill();
  s.g.stroke();
  if (d.sphere) {
    s.g.fillStyle = '#fff9';
    s.g.beginPath();
    s.g.ellipse(-d.w * 0.15, -d.h * 0.17, 6, 3, -0.7, 0, Math.PI * 2);
    s.g.fill();
  } else if (p.kind === 'crate') {
    s.g.strokeStyle = '#633e2e';
    s.g.lineWidth = 3;
    s.g.strokeRect(-18, -18, 36, 36);
    s.g.beginPath();
    s.g.moveTo(-16, -16);
    s.g.lineTo(16, 16);
    s.g.moveTo(16, -16);
    s.g.lineTo(-16, 16);
    s.g.stroke();
  } else if (p.kind === 'domino') {
    s.g.strokeStyle = '#685947';
    s.g.beginPath();
    s.g.moveTo(-7, 0);
    s.g.lineTo(7, 0);
    s.g.stroke();
    s.g.fillStyle = '#51473b';
    for (const y of [-19, 19]) {
      s.g.beginPath();
      s.g.arc(0, y, 3, 0, Math.PI * 2);
      s.g.fill();
    }
  } else if (p.kind === 'bumper') {
    s.g.fillStyle = '#ffe2da';
    s.g.fillRect(-30, -5, 60, 3);
  }
  if (d.motor !== undefined) {
    s.g.fillStyle = '#182b40';
    s.g.beginPath();
    s.g.arc(0, 0, 5, 0, 7);
    s.g.fill();
    s.g.fillRect(8, -2, d.w * 0.26, 4);
  }
  mechanismDetail(s.g, p, p.id === s.selected);
  if (p.id && (isSelected(s, p.id) || p.id === s.firstLink)) {
    s.g.strokeStyle = '#a9f3ba';
    s.g.lineWidth = 1.5 / s.scale;
    s.g.setLineDash([4 / s.scale, 4 / s.scale]);
    s.g.strokeRect(-d.w / 2 - 5, -d.h / 2 - 5, d.w + 10, d.h + 10);
  }
  s.g.restore();
}
