import { PARTS, type Part } from '../src/shared/machine.ts';
import { shape } from '../src/kinetic/shape.ts';
import { paintAcceleratedLabel } from '../src/kinetic/accelerated-labels.ts';
import { projection } from '../src/kinetic/camera.ts';
import { WorkshopScene } from '../src/kinetic/scene.ts';
import type { RenderTier } from '../src/kinetic/scene-quality.ts';
import {
  changedPixels,
  referenceParts,
  referenceRegion,
  REFERENCE_WIDTH as width,
  REFERENCE_HEIGHT as height,
  REFERENCE_ORIGIN as origin,
} from './kinetic-render-reference.ts';
function canvas() {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const g = c.getContext('2d', { willReadFrequently: true });
  if (!g) throw new Error('Reference Canvas unavailable');
  return g;
}
function samples(g: CanvasRenderingContext2D, parts: Part[]) {
  return parts.map((p) => {
    const r = referenceRegion(p);
    return g.getImageData(r.x, r.y, r.width, r.height).data;
  });
}
function evidence(g: CanvasRenderingContext2D, parts: Part[], before: Uint8ClampedArray[]) {
  return samples(g, parts).map((after, i) => {
    const changed = changedPixels(before[i]!, after);
    if (changed < 32) throw new Error('Reference model missing: ' + parts[i]!.kind);
    return { kind: parts[i]!.kind, changed };
  });
}
function captions(g: CanvasRenderingContext2D, parts: Part[]) {
  g.fillStyle = '#e7f0fc';
  g.font = '16px system-ui';
  g.textAlign = 'center';
  for (const p of parts) g.fillText(PARTS[p.kind].name, p.x + origin.x, p.y + origin.y + 100);
}
function canvasSheet(parts: Part[]) {
  const g = canvas();
  g.fillStyle = '#132433';
  g.fillRect(0, 0, width, height);
  const before = samples(g, parts);
  g.save();
  g.translate(origin.x, origin.y);
  const context = {
    g,
    orbit: false,
    yaw: 0,
    pitch: 0,
    scale: 1,
    selected: '',
    selectedIds: new Set<string>(),
    firstLink: '',
    signals: new Set<string>(),
  };
  for (const p of parts) shape(context, p);
  g.restore();
  const counts = evidence(g, parts, before);
  captions(g, parts);
  return { name: 'canvas', counts, png: g.canvas.toDataURL() };
}
function gpuSheet(parts: Part[], tier: RenderTier, orbit = false) {
  const g = canvas();
  let lost = false;
  const scene = new WorkshopScene(document.body, () => (lost = true), tier);
  const yaw = orbit ? 0.32 : 0;
  const pitch = orbit ? 0.38 : 0;
  const view = { width, height, scale: 1, ox: origin.x, oy: origin.y, yaw, pitch, roll: 0 };
  try {
    scene.setVisible(true);
    scene.render([], view);
    g.drawImage(scene.canvas, 0, 0, width, height);
    const before = samples(g, parts);
    scene.render(parts, view);
    g.drawImage(scene.canvas, 0, 0, width, height);
    const gl = scene.canvas.getContext('webgl2');
    if (!gl || lost || gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error('WebGL reference failure');
    const counts = orbit ? [] : evidence(g, parts, before);
    const m = projection(yaw, pitch, 0);
    g.save();
    g.translate(origin.x + 480, origin.y + 310);
    g.transform(m.a, m.b, m.c, m.d, 0, 0);
    g.translate(-480, -310);
    for (const p of parts) paintAcceleratedLabel(g, p);
    g.restore();
    if (!orbit) captions(g, parts);
    return { name: orbit ? 'webgl-high-orbit' : 'webgl-' + tier, counts, png: g.canvas.toDataURL() };
  } finally {
    scene.dispose();
  }
}
export function captureReferenceSheets() {
  const parts = referenceParts();
  const tiers: RenderTier[] = ['low', 'medium', 'high'];
  return [canvasSheet(parts), ...tiers.map((tier) => gpuSheet(parts, tier)), gpuSheet(parts, 'high', true)];
}
