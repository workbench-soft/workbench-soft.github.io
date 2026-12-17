// Runs inside the bench browser page. It renders the whole catalogue through the GPU scene and
// times each frame from submit to a one-pixel read-back, so GPU work is included.
import { PARTS, type Kind, type Part } from '../src/shared/machine.ts';
import { captureReferenceSheets } from './kinetic-render-reference-page.ts';
import { checkSceneLifecycle } from './kinetic-render-lifecycle.ts';
import type { RenderQuality } from '../src/kinetic/scene-quality.ts';
import { frameCadenceStats, renderSampleStats } from './kinetic-render-samples.ts';

type SceneModule = typeof import('../src/kinetic/scene.ts');
type Stats = ReturnType<typeof renderSampleStats> & {
  tier: RenderQuality;
  zoom: string;
  frames: number;
  cadence: ReturnType<typeof frameCadenceStats>;
};

const nextFrame = () => new Promise<number>(requestAnimationFrame);

function fixture(count: number): Part[] {
  const kinds = Object.keys(PARTS) as Kind[];
  return Array.from({ length: count }, (_, i) => ({
    id: `bench-${i}`,
    kind: kinds[i % kinds.length]!,
    x: 40 + (i % 16) * 58,
    y: 40 + Math.floor(i / 16) * 46,
    a: 0,
  }));
}

function view(zoom: 'fit' | 'close') {
  const scale = zoom === 'fit' ? Math.min(innerWidth / 1000, innerHeight / 700) : 1;
  const ox = zoom === 'fit' ? (innerWidth - 960 * scale) / 2 : -200;
  const oy = zoom === 'fit' ? (innerHeight - 620 * scale) / 2 : -100;
  return { width: innerWidth, height: innerHeight, scale, ox, oy, yaw: 0.35, pitch: 0.25, roll: 0 };
}

async function measure(module: SceneModule, tier: RenderQuality, zoom: 'fit' | 'close', count: number, frames: number) {
  let lost = false;
  const scene = new module.WorkshopScene(document.body, () => (lost = true), tier);
  const times: number[] = [];
  const intervals: number[] = [];
  try {
    scene.setVisible(true);
    const gl = scene.canvas.getContext('webgl2');
    if (!gl) throw new Error('WebGL2 unavailable during benchmark');
    const pixel = new Uint8Array(4);
    const parts = fixture(count);
    const camera = view(zoom);
    let previousFrame = await nextFrame();
    for (let frame = 0; frame < 20 + frames; frame++) {
      for (const [i, part] of parts.entries()) part.a = Math.sin(frame / 9 + i) * 0.4;
      const start = performance.now();
      scene.render(parts, camera, true, start);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      const renderMs = performance.now() - start;
      const next = await nextFrame();
      if (frame >= 20) {
        times.push(renderMs);
        intervals.push(next - previousFrame);
      }
      previousFrame = next;
    }
    if (lost || gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error('WebGL benchmark failed');
  } finally {
    scene.dispose();
  }
  const stats: Stats = {
    tier,
    zoom,
    frames: times.length,
    ...renderSampleStats(times),
    cadence: frameCadenceStats(intervals),
  };
  return stats;
}

async function run(root: string, count: number, frames = 120) {
  const module = (await import(/* @vite-ignore */ `${root}/src/kinetic/scene.ts`)) as SceneModule;
  // A discarded pass warms the JIT and shader cache so the first measured tier is not penalised.
  await measure(module, 'low', 'fit', count, 20);
  const results: Stats[] = [];
  for (const zoom of ['fit', 'close'] as const)
    for (const tier of ['low', 'medium', 'high'] as const)
      results.push(await measure(module, tier, zoom, count, frames));
  return results;
}

(window as Window & { kineticBench?: typeof run }).kineticBench = run;
(window as Window & { kineticReferences?: typeof captureReferenceSheets }).kineticReferences = captureReferenceSheets;
(window as Window & { kineticLifecycle?: typeof checkSceneLifecycle }).kineticLifecycle = checkSceneLifecycle;
document.title = 'ready';
