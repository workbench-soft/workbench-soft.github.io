import { describe, expect, it } from 'vitest';
import { MeshStandardMaterial, Object3D, OrthographicCamera, Scene, Vector3, type BufferGeometry } from 'three';
import { PARTS, type Kind, type Part } from '../shared/machine.ts';
import { createBatch } from './gpu-batch-factory.ts';
import { hamsterGeometry } from './gpu-hamster.ts';
import { configureCamera } from './gpu-camera.ts';
import { fitCamera, sceneBounds, type Orbit } from './viewport-fit.ts';

function outsideMargin(geometry: BufferGeometry, transform: Object3D, part: Part, orbit: Orbit) {
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 30000);
  const view = { ...fitCamera(sceneBounds([part], [], orbit), 240, 240), width: 240, height: 240, ...orbit };
  configureCamera(camera, view);
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  transform.updateMatrix();
  const clipped: { kind: Kind; x: number; y: number }[] = [];
  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) {
        const p = new Vector3(x, y, z).applyMatrix4(transform.matrix).project(camera);
        const sx = ((p.x + 1) * view.width) / 2;
        const sy = ((1 - p.y) * view.height) / 2;
        if (sx < 29.99 || sx > 210.01 || sy < 29.99 || sy > 210.01) clipped.push({ kind: part.kind, x: sx, y: sy });
      }
    }
  }
  return clipped;
}

describe('3D fit includes render depth and decorative geometry', () => {
  it('keeps all catalogue bodies and details inside the fit margin at the camera limits', () => {
    const metal = new MeshStandardMaterial();
    for (const kind of Object.keys(PARTS) as Kind[]) {
      const batch = createBatch(new Scene(), kind, metal);
      const meshes = [{ geometry: batch.mesh.geometry, z: PARTS[kind].sphere ? 0 : -batch.depth / 2 }];
      if (batch.detail) meshes.push({ geometry: batch.detail.geometry, z: 2 });
      for (const a of [0, Math.PI / 4]) {
        const part = { id: 'selected', kind, x: -250, y: 750, a };
        const transform = new Object3D();
        transform.rotation.z = -a;
        for (const [yaw, pitch] of [
          [1.15, 0.01],
          [-1.15, -1.05],
          [0, 1.05],
          [1.15, 1.05],
        ]) {
          for (const { geometry, z } of meshes) {
            transform.position.set(part.x, -part.y, z);
            expect(outsideMargin(geometry, transform, part, { yaw, pitch })).toEqual([]);
          }
        }
      }
      batch.mesh.geometry.dispose();
      (batch.mesh.material as MeshStandardMaterial).dispose();
      batch.mesh.dispose();
      batch.detail?.geometry.dispose();
      batch.detail?.dispose();
    }
    metal.dispose();
  });

  it('also frames the independently upright hamster in front of the wheel', () => {
    const { body, features } = hamsterGeometry();
    for (const a of [0, Math.PI / 4, Math.PI / 2]) {
      const part: Part = { id: 'selected', kind: 'hamster', x: 480, y: 310, a };
      const transform = new Object3D();
      transform.position.set(part.x, -part.y + Math.sin(a * 8) * 1.4, 2);
      for (const geometry of [body, features])
        expect(outsideMargin(geometry, transform, part, { yaw: 1.15, pitch: 1.05 })).toEqual([]);
    }
    body.dispose();
    features.dispose();
  });
});
