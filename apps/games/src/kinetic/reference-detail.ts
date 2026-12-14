import { PARTS, type Part } from '../shared/machine.ts';
import type { PartSpec } from '../shared/machine-materials.ts';
import { familyOf } from './gpu-model-family.ts';
import { modelFasteners } from './model-fasteners.ts';

/** Marks align to the scaled 3D body; Canvas reverses the local model's y axis. */
export function paintFasteners(g: CanvasRenderingContext2D, p: Part, shaped: PartSpec) {
  const points = modelFasteners(p.kind);
  if (!points.length) return;
  const spec = PARTS[p.kind];
  const sx = shaped.w / spec.w;
  const sy = shaped.h / spec.h;
  g.save();
  for (const [x, y] of points) {
    const cy = y === 0 ? 0 : -y * sy;
    g.fillStyle = '#243b50';
    g.beginPath();
    g.ellipse(x * sx, cy, 2.6 * sx, 2.6 * sy, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#e7f0fc';
    g.beginPath();
    g.ellipse(x * sx, cy, 0.9 * sx, 0.9 * sy, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** The lever support stays fixed in world axes while the arm rotates. */
export function paintLeverMount(g: CanvasRenderingContext2D, p: Part) {
  if (familyOf(p.kind) !== 'lever') return;
  const offset = PARTS[p.kind].pivotOffset ?? 0;
  g.save();
  g.rotate(-p.a);
  g.fillStyle = '#243b50';
  g.beginPath();
  g.moveTo(offset - 3, 0);
  g.lineTo(offset + 3, 0);
  g.lineTo(offset + 10, 20);
  g.lineTo(offset - 10, 20);
  g.fill();
  g.fillRect(offset - 13, 18, 26, 4);
  g.restore();
}

/** A motor wheel has a visible tyre and three rotating spokes; arms retain their old mark. */
export function paintMotorMark(g: CanvasRenderingContext2D, p: Part, spec: PartSpec) {
  if (spec.motor === undefined) return;
  g.save();
  g.fillStyle = '#182b40';
  if (familyOf(p.kind) === 'wheel') {
    g.strokeStyle = '#243b50';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(0, 0, spec.w / 2 - 3, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 3; i++) {
      g.fillRect(-2.5, -spec.w * 0.3, 5, spec.w * 0.3);
      g.rotate((Math.PI * 2) / 3);
    }
    g.beginPath();
    g.arc(0, 0, 7, 0, Math.PI * 2);
    g.fill();
  } else {
    g.beginPath();
    g.arc(0, 0, 5, 0, 7);
    g.fill();
    g.fillRect(8, -2, spec.w * 0.26, 4);
  }
  g.restore();
}
