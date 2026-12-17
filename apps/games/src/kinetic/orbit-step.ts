import { rotateOrbit } from './orientation.ts';
import type { EditorState } from './state.ts';

export type OrbitStep = 'orbit-left' | 'orbit-right' | 'orbit-up' | 'orbit-down';

export function isOrbitStep(action: string): action is OrbitStep {
  return action === 'orbit-left' || action === 'orbit-right' || action === 'orbit-up' || action === 'orbit-down';
}

type Camera = Pick<EditorState, 'orbit' | 'yaw' | 'pitch' | 'roll' | 'velocity' | 'invalidate'>;

export function stepOrbit(s: Camera, action: OrbitStep) {
  if (!s.orbit) return false;
  const x = action === 'orbit-left' ? 20 : action === 'orbit-right' ? -20 : 0;
  const y = action === 'orbit-up' ? -20 : action === 'orbit-down' ? 20 : 0;
  s.velocity = { x: 0, y: 0 };
  rotateOrbit(s, x, y);
  s.invalidate();
  return true;
}

export function resetOrbit(s: Camera) {
  Object.assign(s, { yaw: 0, pitch: 0, roll: 0, velocity: { x: 0, y: 0 } });
  s.invalidate();
}
