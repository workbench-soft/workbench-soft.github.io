import type { PartSpec } from '../shared/machine-materials.ts';

// Pivot pin; a spring catapult adds its torsion coil and the throwing cup.
export function paintPivot(g: CanvasRenderingContext2D, d: PartSpec) {
  const pin = d.pivotOffset ?? 0;
  g.beginPath();
  g.arc(pin, 0, 7, 0, Math.PI * 2);
  g.fill();
  if (!d.catapult) return;
  g.beginPath();
  for (let turn = 0; turn < 3; turn++) g.arc(pin, 0, 10 + turn * 3, 0, Math.PI * 1.6);
  g.stroke();
  const tip = d.w / 2 - 6;
  g.beginPath();
  g.moveTo(tip - 14, -d.h / 2);
  g.lineTo(tip - 10, -d.h / 2 - 8);
  g.moveTo(tip, -d.h / 2);
  g.lineTo(tip, -d.h / 2 - 9);
  g.stroke();
}
