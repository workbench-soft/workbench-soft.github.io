import { unionRegion, type DirtyRegion } from './dirty-region.js';
import type { LiquifyDab } from './liquify-dab.js';
import { createRetouchStroke, type RetouchPoint, type RetouchSession } from './retouch-stroke.js';

export type LiquifyBrush = Omit<LiquifyDab, 'center' | 'delta'>;

type Checkpoint = { begin(): void; finish(): void; discard(): void };

export function createLiquifyStrokeInput(
  apply: (dab: LiquifyDab) => DirtyRegion | null,
  available: () => boolean,
  checkpoint?: Checkpoint,
) {
  let current: RetouchSession | null = null;

  function finish() {
    const stroke = current;
    current = null;
    if (!stroke) return null;
    try {
      const region = stroke.finish();
      checkpoint?.finish();
      return region;
    } catch (error) {
      checkpoint?.discard();
      throw error;
    }
  }

  function begin(start: RetouchPoint, brush: LiquifyBrush) {
    if (!available() || !Number.isFinite(start.x) || !Number.isFinite(start.y)) return null;
    const prior = finish();
    const settings = { ...brush };
    let previous = { ...start };
    checkpoint?.begin();
    try {
      current = createRetouchStroke(start, settings.size, (center) => {
        const delta = { x: center.x - previous.x, y: center.y - previous.y };
        previous = center;
        return apply({ ...settings, center, delta });
      });
    } catch (error) {
      checkpoint?.discard();
      throw error;
    }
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
      checkpoint?.discard();
    },
  };
}
