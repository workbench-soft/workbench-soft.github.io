import { Vector3, type OrthographicCamera } from 'three';
import { orbitBasis, type Orbit } from './orientation.ts';
import type { TerrainView } from './gpu-terrain.ts';

export type View = { width: number; height: number; scale: number; ox: number; oy: number } & Orbit & TerrainView;
const CENTER = new Vector3(480, -310, 0);
const DISTANCE = 12000;

// Match the 2D editor's orthographic projection exactly, so a click hits the same physical coordinates.
export function configureCamera(camera: OrthographicCamera, view: View) {
  const { width, height, scale, ox, oy } = view;
  const x = ox / scale + 480;
  const y = oy / scale + 310;
  camera.left = -x;
  camera.right = width / scale - x;
  camera.top = y;
  camera.bottom = y - height / scale;
  const { forward, up } = orbitBasis(view);
  camera.up.set(up[0], up[2], -up[1]);
  camera.position.set(
    CENTER.x - DISTANCE * forward[0],
    CENTER.y - DISTANCE * forward[2],
    CENTER.z + DISTANCE * forward[1],
  );
  camera.lookAt(CENTER);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
