import type { PartRenderContext } from './render-context.ts';
import type { Part } from '../shared/machine.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';
import { partOutline, partSurfaceMarks } from './part-outline.ts';
import { paintToy } from './toy-detail.ts';
import { paintRunner } from './runner-detail.ts';
import { paintAppliance } from './appliance-detail.ts';
import { projection, unproject } from './camera.ts';
import { mechanismDetail } from './mechanism-detail.ts';
import { sphereGlint, surfaceFill } from './surface-paint.ts';
import { isSelected } from './selection-state.ts';
import { paintFireDetail } from './fire-detail.ts';

export function shape(s: PartRenderContext, p: Part, alpha = 1) {
  const d = shapedSpec(p);
  s.g.save();
  s.g.translate(p.x, p.y);
  s.g.rotate(p.a);
  s.g.globalAlpha = alpha;
  if (s.orbit) {
    // Extruded sides follow the camera's projected depth axis.
    const m = projection(s.yaw, s.pitch, s.roll);
    const { x: dx, y: dy } = unproject(m.zx * 13, m.zy * 13, s.yaw, s.pitch, s.roll);
    const c = Math.cos(p.a);
    const sine = Math.sin(p.a);
    for (let i = 4; i > 0; i--) {
      s.g.save();
      s.g.translate(((dx * c + dy * sine) * i) / 4, ((-dx * sine + dy * c) * i) / 4);
      s.g.fillStyle = '#101722';
      partOutline(s.g, d);
      s.g.fill();
      s.g.restore();
    }
  }
  s.g.fillStyle = surfaceFill(s.g, p);
  s.g.strokeStyle = '#0c1420';
  s.g.lineWidth = 2;
  partOutline(s.g, d);
  s.g.fill();
  s.g.stroke();
  partSurfaceMarks(s.g, d);
  if (d.toy) paintToy(s.g, d.toy);
  if (d.runner) paintRunner(s.g, d.runner, d.w, p.a);
  if (d.appliance) paintAppliance(s.g, d.appliance, d.w, d.h, d.appliance.mode === 'socket' ? !!p.switchOn : s.signals.has(p.id));
  const glint = sphereGlint(p);
  if (glint) {
    s.g.fillStyle = glint.color;
    s.g.beginPath();
    s.g.ellipse(-d.w * 0.15, -d.h * 0.17, glint.rx, glint.ry, -0.7, 0, Math.PI * 2);
    s.g.fill();
  } else if (p.kind === 'crate') {
    s.g.strokeStyle = '#633e2e';
    s.g.lineWidth = 3;
    s.g.strokeRect(-18, -18, 36, 36);
    s.g.lineWidth = 1;
    s.g.beginPath();
    for (const x of [-d.w / 5, d.w / 5]) {
      s.g.moveTo(x, -18);
      s.g.lineTo(x, 18);
    }
    s.g.stroke();
    s.g.lineWidth = 3;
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
  paintFireDetail(s.g, p);
  if (p.id && (isSelected(s, p.id) || p.id === s.firstLink)) {
    s.g.strokeStyle = '#a9f3ba';
    s.g.lineWidth = 1.5 / s.scale;
    s.g.setLineDash([4 / s.scale, 4 / s.scale]);
    s.g.strokeRect(-d.w / 2 - 5, -d.h / 2 - 5, d.w + 10, d.h + 10);
  }
  s.g.restore();
}
