import type { PartSpec } from '../shared/machine-materials.ts';
import { paintProp } from './prop-detail.ts';

export function partOutline(graphics: CanvasRenderingContext2D, spec: PartSpec) {
  graphics.beginPath();
  if (spec.fixtures) {
    for (const box of spec.fixtures) {
      graphics.save();
      graphics.translate(box.x, box.y);
      graphics.rotate(box.angle);
      graphics.rect(-box.w / 2, -box.h / 2, box.w, box.h);
      graphics.restore();
    }
  } else if (spec.round) {
    graphics.arc(0, 0, spec.w / 2, 0, Math.PI * 2);
  } else {
    graphics.roundRect(-spec.w / 2, -spec.h / 2, spec.w, spec.h, 3);
  }
}

export function partSurfaceMarks(graphics: CanvasRenderingContext2D, spec: PartSpec, flip = false) {
  if (spec.prop) paintProp(graphics, spec.prop, spec, flip);
  if (spec.compliant) {
    graphics.fillStyle = '#305c54';
    graphics.fillRect(-spec.w * 0.37, -2, spec.w * 0.74, 4);
  }
  if (spec.oneWay) {
    graphics.fillStyle = '#e9f8ff';
    graphics.fillRect(-spec.w / 2 + 4, -spec.h / 2 + 1, spec.w - 8, 2);
  }
  if (spec.massOffsetX !== undefined) {
    graphics.fillStyle = '#182b40';
    graphics.beginPath();
    graphics.arc(spec.massOffsetX, 0, 4, 0, Math.PI * 2);
    graphics.fill();
  }
}
