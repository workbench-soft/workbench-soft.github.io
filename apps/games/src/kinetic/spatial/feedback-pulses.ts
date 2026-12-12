import type { Camera } from 'three';
import { livePulses, notePulses, paintPulses, type PulseProjection } from '../motion-pulse.ts';
import type { EditorState } from '../state.ts';
import { toScreen } from './overlay-2d.ts';

type View = { width: number; height: number };

/** Project a world-space ring as a screen-facing circle at the part's true depth. */
export function pulseProjection(camera: Camera, { width, height }: View): PulseProjection {
  const [rx, ry, rz] = camera.matrixWorld.elements;
  return (pulse, radius) => {
    const { x, y, z } = pulse;
    const center = toScreen(camera, [x, y, z], width, height);
    if (!center.visible) return null;
    const edge = toScreen(camera, [x + rx * radius, y - ry * radius, z + rz * radius], width, height);
    const r = Math.hypot(edge.x - center.x, edge.y - center.y);
    if (!Number.isFinite(r) || r <= 0) return null;
    if (center.x + r < 0 || center.x - r > width || center.y + r < 0 || center.y - r > height) return null;
    return { x: center.x, y: center.y, r };
  };
}

export function paintSpatialPulses(s: EditorState, camera: Camera, now: number, reducedMotion: boolean) {
  notePulses(s, now, reducedMotion);
  return livePulses(s) > 0 && paintPulses(s.g, s, now, pulseProjection(camera, s));
}
