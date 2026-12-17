import { browserStorage } from './library-preferences.ts';
import { clampPitch, clampYaw } from './camera.ts';
import { MAX_VIEW_SCALE, MIN_VIEW_SCALE } from './viewport-fit.ts';

export type SavedView = {
  schemaVersion: 1;
  runId?: string;
  x: number;
  y: number;
  scale: number;
  yaw: number;
  pitch: number;
  roll?: number;
  orbit: boolean;
};
export const VIEW_KEY = 'kinetic-view-v1';
type View = {
  width: number;
  height: number;
  ox: number;
  oy: number;
  scale: number;
  yaw: number;
  pitch: number;
  roll?: number;
  orbit: boolean;
};

export function decodeView(raw: string | null): SavedView | undefined {
  try {
    const value = JSON.parse(raw ?? 'null') as SavedView;
    if (
      !value ||
      value.schemaVersion !== 1 ||
      typeof value.orbit !== 'boolean' ||
      ![value.x, value.y, value.scale, value.yaw, value.pitch].every(Number.isFinite) ||
      Math.abs(value.x) > 100000 ||
      Math.abs(value.y) > 100000 ||
      value.scale < MIN_VIEW_SCALE ||
      value.scale > MAX_VIEW_SCALE ||
      Math.abs(value.yaw) > Math.PI * 2 ||
      Math.abs(value.pitch) > Math.PI / 2 ||
      (value.roll !== undefined && (!Number.isFinite(value.roll) || Math.abs(value.roll) > Math.PI))
    )
      return;
    // Earlier clients accepted angles that could make pointer unprojection singular.
    return { ...value, yaw: clampYaw(value.yaw), pitch: clampPitch(value.pitch) };
  } catch {
    return;
  }
}

export function captureView(view: View): SavedView {
  return {
    schemaVersion: 1,
    x: (view.width / 2 - view.ox) / view.scale,
    y: (view.height / 2 - view.oy) / view.scale,
    scale: view.scale,
    yaw: clampYaw(view.yaw),
    pitch: clampPitch(view.pitch),
    ...(view.roll ? { roll: view.roll } : {}),
    orbit: view.orbit,
  };
}

export function applyView(view: View, saved: SavedView) {
  Object.assign(view, {
    ox: view.width / 2 - saved.x * saved.scale,
    oy: view.height / 2 - saved.y * saved.scale,
    scale: saved.scale,
    yaw: clampYaw(saved.yaw),
    pitch: clampPitch(saved.pitch),
    roll: saved.roll ?? 0,
    orbit: saved.orbit,
  });
}

export function restoreRunView(view: View, runId: string) {
  try {
    const saved = decodeView(browserStorage()?.getItem(VIEW_KEY) ?? null);
    if (saved?.runId !== runId) return false;
    applyView(view, saved);
    return true;
  } catch {
    return false;
  }
}
