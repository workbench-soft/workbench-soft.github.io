import type { AxisDrag } from './axis-drag.ts';
import type { Part } from '../../shared/machine.ts';
import { browserStorage } from '../library-preferences.ts';
import type { EditorState } from '../state.ts';
import type { Refusal } from './overlap.ts';
import type { Solid } from './solid.ts';
import type { SpatialGroupDrag } from './group-drag.ts';
import type { Axis, Quat, Vec3 } from './types.ts';
import {
  decodeSpatialView,
  encodeSpatialView,
  SPATIAL_VIEW_KEY,
  DEFAULT_SPATIAL_VIEW,
  type SavedSpatialView,
} from './view-store.ts';

/** Floor of a spatial mission: the bottom edge of the planar board, so migrated designs stand on it. */
export const FLOOR_Y = 620;

export type Ghost = {
  center: Vec3;
  q: Quat;
  solid: Solid;
  reason: string;
  refusal: Refusal | null;
  context: string;
};
export type Drag =
  | { mode: 'move'; pointer: number; base: Part; grab: Vec3; moved: boolean; group?: SpatialGroupDrag; axisDrag?: AxisDrag }
  | { mode: 'height'; pointer: number; base: Part; y: number; moved: boolean; group?: SpatialGroupDrag }
  | { mode: 'turn'; pointer: number; base: Part; axis: Axis; angle: number; moved: boolean }
  | { mode: 'orbit'; pointer: number; x: number; y: number }
  | { mode: 'pan'; pointer: number; x: number; y: number };

/** Editor state of a spatial mission that the planar `EditorState` has no field for. */
export type SpatialSession = SavedSpatialView & {
  target: [number, number, number];
  scale: number;
  gridY: number;
  ghost: Ghost | null;
  drag: Drag | null;
  fingers: Map<number, { x: number; y: number }>;
  /** When each see-through body started to fade, for the cut animation. */
  fading: Map<string, number>;
  refusal: { id: string; until: number } | null;
};

const sessions = new WeakMap<EditorState, SpatialSession>();

export function spatialSession(s: EditorState): SpatialSession {
  let session = sessions.get(s);
  if (session) return session;
  let saved = decodeSpatialView(null);
  try {
    saved = decodeSpatialView(browserStorage()?.getItem(SPATIAL_VIEW_KEY) ?? null);
  } catch {
    /* A blocked storage keeps the default view. */
  }
  session = {
    ...saved,
    target: [480, FLOOR_Y - 120, 0],
    scale: 0.8,
    gridY: FLOOR_Y,
    ghost: null,
    drag: null,
    fingers: new Map(),
    fading: new Map(),
    refusal: null,
  };
  sessions.set(s, session);
  return session;
}

export function saveSpatialView(session: SpatialSession) {
  const { schemaVersion, view, yaw, pitch, cut } = session;
  try {
    browserStorage()?.setItem(SPATIAL_VIEW_KEY, encodeSpatialView({ schemaVersion, view, yaw, pitch, cut }));
  } catch {
    /* The view stays for this visit only. */
  }
}

export function resetSpatialView(s: EditorState) {
  const session = spatialSession(s);
  Object.assign(session, DEFAULT_SPATIAL_VIEW, {
    target: [480, FLOOR_Y - 120, 0],
    scale: 0.8,
    gridY: FLOOR_Y,
    ghost: null,
    drag: null,
    refusal: null,
  });
  session.fingers.clear();
  session.fading.clear();
  saveSpatialView(session);
}
