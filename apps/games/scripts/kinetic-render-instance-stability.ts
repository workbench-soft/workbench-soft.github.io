import { InstancedMesh } from 'three';
import { WorkshopScene } from '../src/kinetic/scene.ts';
import { part } from '../src/shared/machine-puzzle-builder.ts';

const view = { width: 320, height: 240, scale: 1, ox: 0, oy: 0, yaw: 0, pitch: 0 };

export function checkStableInstanceUploads() {
  const count = 240;
  const parts = Array.from({ length: count }, (_, i) =>
    part('stable-' + i, 'ball', 20 + (i % 16) * 18, 20 + Math.floor(i / 16) * 14),
  );
  const scene = new WorkshopScene(
    document.body,
    () => {
      throw Error('Instance stability context lost');
    },
    'low',
  );
  try {
    scene.setVisible(true);
    scene.render(parts, view);
    const body = scene.scene.children.find(
      (node): node is InstancedMesh => node instanceof InstancedMesh && node.instanceColor !== null,
    )!;
    const matrix = body.instanceMatrix;
    const color = body.instanceColor!;
    const versions = () => [matrix.version, color.version] as const;
    const before = versions();
    scene.render(parts, { ...view, ox: 2 });
    const stable = versions();
    if (stable[0] !== before[0] || stable[1] !== before[1]) throw Error('Unchanged instance upload');
    for (const p of parts) p.x++;
    scene.render(parts, view);
    const moving = versions();
    if (moving[0] !== stable[0] + 1 || moving[1] !== stable[1]) throw Error('Incorrect moving instance upload');
    const gl = scene.canvas.getContext('webgl2');
    if (!gl || gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('Instance stability WebGL error');
    return { parts: count, previousActiveBytes: count * 76, stableBytes: 0, movingBytes: count * 64 };
  } finally {
    scene.dispose();
  }
}
