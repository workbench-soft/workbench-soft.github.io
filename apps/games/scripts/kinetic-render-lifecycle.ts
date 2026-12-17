import { SpatialRuntime } from '../src/kinetic/spatial/runtime.ts';
import { spatialLifecycle } from './kinetic-render-spatial-lifecycle.ts';
import { checkIndexedModel } from './kinetic-render-indexed-model.ts';
import { checkStableInstanceUploads } from './kinetic-render-instance-stability.ts';
import { checkShadowModes } from './kinetic-render-shadow.ts';
import { WorkshopScene } from '../src/kinetic/scene.ts';
import { part } from '../src/shared/machine-puzzle-builder.ts';

const view = { width: 320, height: 240, scale: 1, ox: 0, oy: 0, yaw: 0, pitch: 0 };
const parts = [part('lifecycle', 'crate', 150, 100)];
const nextFrame = () => new Promise(requestAnimationFrame);

function check(value: boolean, message: string) {
  if (!value) throw Error(message);
}

/** Actual contexts: intentional teardown must never report an unexpected loss. */
export async function checkSceneLifecycle() {
  let losses = 0;
  const count = 18;
  const runtime = new SpatialRuntime();
  const original = document.querySelectorAll('canvas.kinetic-3d').length;
  for (let i = 0; i < count; i++) {
    const scene = new WorkshopScene(document.body, () => losses++, 'low');
    const spatial = spatialLifecycle(runtime, scene);
    const gl = scene.canvas.getContext('webgl2');
    try {
      if (!gl) throw Error('Lifecycle WebGL unavailable');
      scene.setVisible(true);
      scene.render(parts, view, false, 0, { camera: spatial.camera });
      gl.finish();
      check(!gl.isContextLost() && gl.getError() === gl.NO_ERROR, 'New context could not render');
    } finally {
      scene.dispose();
      scene.dispose();
    }
    spatial.verify();
    check(!scene.canvas.isConnected, 'Disposed canvas retained');
    check(gl !== null && gl.isContextLost(), 'Disposed context not released');
    await nextFrame();
  }
  check(losses === 0, 'Intentional disposal reported unexpected context loss');
  const active = new WorkshopScene(document.body, () => losses++, 'low');
  try {
    const gl = active.canvas.getContext('webgl2');
    const extension = gl?.getExtension('WEBGL_lose_context');
    if (!extension) throw Error('Context-loss test extension unavailable');
    active.render(parts, view);
    const event = new Promise<void>((resolve) => {
      active.canvas.addEventListener('webglcontextlost', () => resolve(), { once: true });
    });
    extension.loseContext();
    await event;
    check(losses === 1, 'Genuine context loss did not invoke fallback exactly once');
  } finally {
    active.dispose();
  }
  await nextFrame();
  check(document.querySelectorAll('canvas.kinetic-3d').length === original, 'Scene canvas count grew');
  return {
    disposedContexts: count,
    spatialContexts: count,
    unexpectedLosses: losses - 1,
    genuineLosses: 1,
    shadowModes: checkShadowModes(),
    instanceUploads: checkStableInstanceUploads(),
    indexedModel: checkIndexedModel(),
  };
}
