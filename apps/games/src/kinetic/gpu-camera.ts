import { Vector3, type OrthographicCamera } from 'three';

export type View = { width: number; height: number; scale: number; ox: number; oy: number; yaw: number; pitch: number };
const CENTER = new Vector3(480, -310, 0);
const DISTANCE = 12000;

// Match the 2D editor's orthographic projection exactly, so a click hits the same physical coordinates.
export function configureCamera(camera: OrthographicCamera, view: View) {
  const { width, height, scale, ox, oy, yaw, pitch } = view;
  const x = ox / scale + 480;
  const y = oy / scale + 310;
  camera.left = -x;
  camera.right = width / scale - x;
  camera.top = y;
  camera.bottom = y - height / scale;
  camera.up.set(-Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), Math.cos(yaw) * Math.sin(pitch));
  camera.position.set(
    CENTER.x - DISTANCE * Math.sin(yaw) * Math.cos(pitch),
    CENTER.y - DISTANCE * Math.sin(pitch),
    DISTANCE * Math.cos(yaw) * Math.cos(pitch),
  );
  camera.lookAt(CENTER);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
