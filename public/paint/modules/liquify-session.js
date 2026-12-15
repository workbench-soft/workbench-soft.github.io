// Generated from src/paint/engine/liquify-session.ts. Do not edit directly.
import { applyLiquifyDab } from './liquify-dab.js';
import { createLiquifyField } from './liquify-field.js';
import { createLiquifyRenderer } from './liquify-render.js';
import { createLiquifyStrokeInput } from './liquify-stroke.js';
const tileSize = 64;
export function createLiquifySession(source, writePreview, mask) {
  const { width, height } = source.canvas;
  const field = createLiquifyField(width, height);
  const renderer = createLiquifyRenderer(source);
  const touched = new Map();
  let before = false;
  let closed = false;
  const stroke = createLiquifyStrokeInput(dab, () => !closed && !before, {
    begin: field.journal.begin,
    finish: field.journal.finish,
    discard() {
      for (const region of field.journal.discard()) writePreview({ region, data: warped(region) });
    },
  });
  function remember(region) {
    for (let y = Math.floor(region.y / tileSize) * tileSize; y < region.y + region.h; y += tileSize) {
      for (let x = Math.floor(region.x / tileSize) * tileSize; x < region.x + region.w; x += tileSize) {
        touched.set(x + ':' + y, { x, y, w: Math.min(tileSize, width - x), h: Math.min(tileSize, height - y) });
      }
    }
  }
  const original = (r) => source.getImageData(r.x, r.y, r.w, r.h).data;
  const warped = (r) => renderer.render(field, r);
  function dab(brush) {
    if (closed || before) return null;
    const region = applyLiquifyDab(field, brush, mask);
    if (!region) return null;
    remember(region);
    writePreview({ region, data: warped(region) });
    return region;
  }
  function setBefore(show) {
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
  function apply(collect) {
    if (closed) return 0;
    stroke.finish();
    setBefore(false);
    let count = 0;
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
