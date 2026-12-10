import { OrthographicCamera, PerspectiveCamera, Vector3 } from 'three';
import { toRender, type SpatialView, type Vec3 } from './types.ts';
import { clampPitch } from './view-store.ts';

/** Render-frame eye direction and up vector of each projection. */
const FIXED = {
  front: { eye: [0, 0, 1], up: [0, 1, 0] },
  top: { eye: [0, 1, 0], up: [0, 0, -1] },
  side: { eye: [1, 0, 0], up: [0, 1, 0] },
} as const;

export type Frame = {
  view: SpatialView;
  width: number;
  height: number;
  scale: number;
  target: Vec3;
  yaw: number;
  pitch: number;
};
export const FOV = 45;
/** Projections sit far back like the planar orbit camera, so no part falls behind the eye. */
const PROJECTION_DISTANCE = 12000;
const FAR = 40000;
/** Direction from the target to the eye, render frame; yaw turns around the vertical axis. */
export function eyeDirection(frame: Pick<Frame, 'view' | 'yaw' | 'pitch'>): Vector3 {
  if (frame.view !== 'perspective') return new Vector3(...FIXED[frame.view].eye);
  const pitch = clampPitch(frame.pitch);
  const c = Math.cos(pitch);
  return new Vector3(Math.sin(frame.yaw) * c, Math.sin(pitch), Math.cos(frame.yaw) * c);
}

/** Distance at which the perspective camera shows the target at the scale the projections use. */
export const viewDistance = (frame: Pick<Frame, 'height' | 'scale'>) =>
  frame.height / frame.scale / 2 / Math.tan((FOV * Math.PI) / 360);

export function makeCamera(view: SpatialView): PerspectiveCamera | OrthographicCamera {
  return view === 'perspective' ? new PerspectiveCamera(FOV, 1, 1, FAR) : new OrthographicCamera(-1, 1, 1, -1, 1, FAR);
}

export function aimCamera(camera: PerspectiveCamera | OrthographicCamera, frame: Frame) {
  const target = new Vector3(...toRender(frame.target));
  const perspective = camera instanceof PerspectiveCamera;
  if (perspective) camera.aspect = frame.width / frame.height;
  else {
    const w = frame.width / frame.scale / 2;
    const h = frame.height / frame.scale / 2;
    Object.assign(camera, { left: -w, right: w, top: h, bottom: -h });
  }
  const up: Vec3 = frame.view === 'perspective' ? [0, 1, 0] : FIXED[frame.view].up;
  camera.up.set(...up);
  const distance = perspective ? viewDistance(frame) : PROJECTION_DISTANCE;
  camera.position.copy(target).addScaledVector(eyeDirection(frame), distance);
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
