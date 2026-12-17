// Generated from src/paint/engine/liquify-stroke.ts. Do not edit directly.
import { unionRegion } from './dirty-region.js';
import { createRetouchStroke } from './retouch-stroke.js';
export function createLiquifyStrokeInput(apply, available, checkpoint) {
  let current = null;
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
  function begin(start, brush) {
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
    move(point) {
      return available() ? (current?.move(point) ?? null) : null;
    },
    finish,
    discard() {
      current = null;
      checkpoint?.discard();
    },
  };
}
