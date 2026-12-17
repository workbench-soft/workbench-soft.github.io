import { tokens } from '../../../../design/vendor/wbs/tokens.ts';
import type { Rectangle } from './visible-scene-centre.ts';

const gap = tokens.layout.controlGap;
const size = tokens.component.button.androidMinimum;
const inset = tokens.layout.panelPaddingMinimum + tokens.border.default;

export function overlaps(a: Rectangle, b: Rectangle) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

export function outset(r: Rectangle, pad: number): Rectangle {
  return { left: r.left - pad, top: r.top - pad, right: r.right + pad, bottom: r.bottom + pad };
}

export function contextPosition(area: Rectangle, anchor: Rectangle, blockers: Rectangle[], count: number) {
  const avoid = [anchor, ...blockers].map((r) => outset(r, gap));
  const cx = (anchor.left + anchor.right) / 2;
  const cy = (anchor.top + anchor.bottom) / 2;
  for (const cols of [count, Math.ceil(count / 2)]) {
    const rows = Math.ceil(count / cols);
    const w = cols * size + (cols - 1) * gap + 2 * inset;
    const h = rows * size + (rows - 1) * gap + 2 * inset;
    const minX = area.left + gap;
    const maxX = area.right - gap - w;
    const minY = area.top + gap;
    const maxY = area.bottom - gap - h;
    if (maxX < minX || maxY < minY) continue;
    const xs = [minX, maxX, cx - w / 2, ...avoid.flatMap((r) => [r.left - w, r.right])];
    const ys = [minY, maxY, cy - h / 2, ...avoid.flatMap((r) => [r.top - h, r.bottom])];
    let best: { left: number; top: number; cols: number; width: number; height: number } | undefined;
    let distance = Infinity;
    for (const x of xs) {
      const left = Math.max(minX, Math.min(maxX, x));
      for (const y of ys) {
        const top = Math.max(minY, Math.min(maxY, y));
        if (avoid.some((r) => overlaps(r, { left, top, right: left + w, bottom: top + h }))) continue;
        const d = Math.hypot(left + w / 2 - cx, top + h / 2 - cy);
        if (d >= distance) continue;
        best = { left, top, cols, width: w, height: h };
        distance = d;
      }
    }
    if (best) return best;
  }
  return undefined;
}
