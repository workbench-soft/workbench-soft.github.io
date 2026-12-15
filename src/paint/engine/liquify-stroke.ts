import { unionRegion, type DirtyRegion } from './dirty-region.js';
import type { LiquifyDab } from './liquify-dab.js';
import { createRetouchStroke, type RetouchPoint, type RetouchSession } from './retouch-stroke.js';

export type LiquifyBrush = Omit<LiquifyDab, 'center' | 'delta'>;

export function createLiquifyStrokeInput(apply: (dab: LiquifyDab) => DirtyRegion | null, available: () => boolean) {
  let current: RetouchSession | null = null;

  function finish() {
    const stroke = current;
    current = null;
    return stroke?.finish() ?? null;
  }

  function begin(start: RetouchPoint, brush: LiquifyBrush) {
    if (!available() || !Number.isFinite(start.x) || !Number.isFinite(start.y)) return null;
    const prior = finish();
    const settings = { ...brush };
    let previous = { ...start };
    current = createRetouchStroke(start, settings.size, (center) => {
      const delta = { x: center.x - previous.x, y: center.y - previous.y };
      previous = center;
      return apply({ ...settings, center, delta });
    });
    const region = current.initialRegion;
    return region ? unionRegion(prior, region) : prior;
  }

  return {
    begin,
    move(point: RetouchPoint) {
      return available() ? (current?.move(point) ?? null) : null;
    },
    finish,
    discard() {
      current = null;
    },
  };
}
