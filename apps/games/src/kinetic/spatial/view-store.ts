import { SPATIAL_VIEWS, type SpatialView } from './types.ts';

/** Per-device view of spatial missions, kept apart from the planar `kinetic-view-v1` record. */
export const SPATIAL_VIEW_KEY = 'kinetic-spatial-view-v1';

export type SavedSpatialView = {
  schemaVersion: 1;
  view: SpatialView;
  yaw: number;
  pitch: number;
  /** Depth cut of the projections, 0 (everything cut) to 1 (no cut). */
  cut: number;
};

export const DEFAULT_SPATIAL_VIEW: SavedSpatialView = {
  schemaVersion: 1,
  view: 'perspective',
  yaw: 0.5,
  pitch: 0.45,
  cut: 1,
};

/** The perspective camera stops short of straight down, where its up vector would be undefined. */
export const PITCH_LIMIT = 1.48;
export const clampPitch = (pitch: number) => Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, pitch));

const isView = (value: unknown): value is SpatialView => SPATIAL_VIEWS.includes(value as SpatialView);
const within = (value: unknown, limit: number) =>
  typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= limit;

/** A broken or foreign record falls back to the default view instead of blocking the editor. */
export function decodeSpatialView(raw: string | null): SavedSpatialView {
  try {
    const value = JSON.parse(raw ?? 'null') as Partial<SavedSpatialView> | null;
    if (
      !value ||
      value.schemaVersion !== 1 ||
      !isView(value.view) ||
      !within(value.yaw, Math.PI * 2) ||
      !within(value.pitch, Math.PI / 2) ||
      !within(value.cut, 1) ||
      (value.cut as number) < 0
    )
      return DEFAULT_SPATIAL_VIEW;
    return { schemaVersion: 1, view: value.view, yaw: value.yaw!, pitch: value.pitch!, cut: value.cut! };
  } catch {
    return DEFAULT_SPATIAL_VIEW;
  }
}

export const encodeSpatialView = (view: SavedSpatialView) => JSON.stringify(view);
