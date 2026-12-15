import { applyLiquifyDab, type LiquifyDab } from './liquify-dab.js';
import { createLiquifyField } from './liquify-field.js';
import { createLiquifyRenderer } from './liquify-render.js';
import { createLiquifyStrokeInput } from './liquify-stroke.js';
import type { DirtyRegion } from './dirty-region.js';

type Source = Parameters<typeof createLiquifyRenderer>[0];
export type LiquifyPatch = { region: DirtyRegion; data: Uint8ClampedArray };
export type LiquifyCommitPatch = { region: DirtyRegion; before: Uint8ClampedArray; after: Uint8ClampedArray };
const tileSize = 64;

// The source stays immutable; the preview sink writes to a separate raster.
// Apply emits tile pairs for one enclosing editor transaction, not one per tile.
export function createLiquifySession(
  source: Source,
  writePreview: (patch: LiquifyPatch) => void,
  mask?: (x: number, y: number) => number,
) {
  const { width, height } = source.canvas;
  const field = createLiquifyField(width, height);
  const renderer = createLiquifyRenderer(source);
  const touched = new Map<string, DirtyRegion>();
  let before = false;
  let closed = false;
  const stroke = createLiquifyStrokeInput(dab, () => !closed && !before, {
    begin: field.journal.begin,
    finish: field.journal.finish,
    discard() {
      for (const region of field.journal.discard()) writePreview({ region, data: warped(region) });
    },
  });

  function remember(region: DirtyRegion) {
    for (let y = Math.floor(region.y / tileSize) * tileSize; y < region.y + region.h; y += tileSize) {
      for (let x = Math.floor(region.x / tileSize) * tileSize; x < region.x + region.w; x += tileSize) {
        touched.set(x + ':' + y, { x, y, w: Math.min(tileSize, width - x), h: Math.min(tileSize, height - y) });
      }
    }
  }

  const original = (r: DirtyRegion) => source.getImageData(r.x, r.y, r.w, r.h).data;
  const warped = (r: DirtyRegion) => renderer.render(field, r);

  function dab(brush: LiquifyDab) {
    if (closed || before) return null;
    const region = applyLiquifyDab(field, brush, mask);
    if (!region) return null;
    remember(region);
    writePreview({ region, data: warped(region) });
    return region;
  }

  function setBefore(show: boolean) {
    if (closed || show === before) return;
    stroke.finish();
    for (const region of touched.values()) {
      writePreview({ region, data: show ? original(region) : warped(region) });
    }
    before = show;
  }

  function cancel() {
    if (closed) return;
    field.journal.finish();
    stroke.discard();
    setBefore(true);
    closed = true;
    touched.clear();
  }

  function apply(collect: (patch: LiquifyCommitPatch) => void) {
    if (closed) return 0;
    stroke.finish();
    setBefore(false);
    let count = 0;
    // A nonempty field can still leave a flat-color image byte-identical.
    if (field.tileCount) {
      for (const region of touched.values()) {
        const old = original(region);
        const next = warped(region);
        if (old.every((value, i) => value === next[i])) continue;
        collect({ region, before: old, after: next });
        count++;
      }
    }
    closed = true;
    touched.clear();
    return count;
  }

  return { dab, stroke, setBefore, cancel, apply };
}
