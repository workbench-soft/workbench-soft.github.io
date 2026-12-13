import { DirectionalLight, Mesh, OrthographicCamera, ShadowMaterial } from 'three';
import type { Part } from '../src/shared/machine.ts';
import { WorkshopScene } from '../src/kinetic/scene.ts';
import { part } from '../src/shared/machine-puzzle-builder.ts';

const view = { width: 320, height: 240, scale: 1, ox: 0, oy: 0, yaw: 0, pitch: 0 };

export function checkShadowModes() {
  const scene = new WorkshopScene(
    document.body,
    () => {
      throw Error('Shadow mode context lost');
    },
    'high',
  );
  const camera = new OrthographicCamera(-160, 160, 120, -120, 1, 2000);
  camera.position.set(160, -120, 1000);
  camera.updateMatrixWorld();
  const pass = { camera };
  const parts: Part[] = [
    { ...part('front', 'crate', 100, 100), z: 100, q: [0, 0, 0, 1] },
    { ...part('back', 'crate', 220, 100), z: -100, q: [0, 0, 0, 1] },
  ];
  try {
    const sheet = scene.scene.children.find(
      (node): node is Mesh => node instanceof Mesh && node.material instanceof ShadowMaterial,
    )!;
    const key = scene.scene.children.find((node): node is DirectionalLight => node instanceof DirectionalLight)!;
    const results: boolean[][] = [];
    for (const quality of ['high', 'low', 'high'] as const) {
      scene.setQuality(quality);
      scene.render(parts, view);
      results.push([key.castShadow, sheet.visible]);
      scene.render(parts, view, false, 0, pass);
      results.push([key.castShadow, sheet.visible]);
    }
    const expected = [
      [true, true],
      [true, false],
      [false, false],
      [false, false],
      [true, true],
      [true, false],
    ];
    if (JSON.stringify(results) !== JSON.stringify(expected)) throw Error('Incorrect shadow mode transition');
    if ((sheet.material as ShadowMaterial).depthWrite) throw Error('Shadow sheet writes depth');
    const gl = scene.canvas.getContext('webgl2');
    if (!gl || gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('Shadow mode WebGL error');
    return results.length;
  } finally {
    scene.dispose();
  }
}
