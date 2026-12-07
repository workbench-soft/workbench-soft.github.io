import { clampPitch, clampYaw } from './camera.ts';
import type { EditorState } from './state.ts';

export type OrbitStep = 'orbit-left' | 'orbit-right' | 'orbit-up' | 'orbit-down';

export function isOrbitStep(action: string): action is OrbitStep {
  return action === 'orbit-left' || action === 'orbit-right' || action === 'orbit-up' || action === 'orbit-down';
}

type Camera = Pick<EditorState, 'orbit' | 'yaw' | 'pitch' | 'velocity' | 'invalidate'>;

export function stepOrbit(s: Camera, action: OrbitStep) {
  if (!s.orbit) return false;
  const x = action === 'orbit-left' ? -0.12 : action === 'orbit-right' ? 0.12 : 0;
  const y = action === 'orbit-up' ? -0.12 : action === 'orbit-down' ? 0.12 : 0;
  s.velocity = { x: 0, y: 0 };
  s.yaw = clampYaw(s.yaw + x);
  s.pitch = clampPitch(s.pitch + y);
  s.invalidate();
  return true;
}
