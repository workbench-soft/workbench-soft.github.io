import { getLevel } from '../../shared/machine-levels.ts';
import type { EditorState } from '../state.ts';
import type { ViewAction } from '../toolbar-model.ts';
import { MAX_VIEW_SCALE, MIN_VIEW_SCALE } from '../viewport-fit.ts';
import { finishSpatialPointer } from './pointer-motion.ts';
import { resetSpatialView, saveSpatialView, spatialSession, type SpatialSession } from './session.ts';
import type { Vec3 } from './types.ts';
import { DEFAULT_SPATIAL_VIEW } from './view-store.ts';

const clampScale = (scale: number) => Math.max(MIN_VIEW_SCALE, Math.min(MAX_VIEW_SCALE, scale));
/** Room around the outermost centres for the parts themselves. */
const MARGIN = 70;
const CLOSEST_FIT = 1.5;

const middle = (values: number[]) => (Math.min(...values) + Math.max(...values)) / 2;

/** Centres the camera on the points and backs off until all of them are in the picture. */
function frame(s: EditorState, points: Vec3[]) {
  if (!points.length) return false;
  const axis = (index: 0 | 1 | 2) => points.map((point) => point[index]);
  const target: Vec3 = [middle(axis(0)), middle(axis(1)), middle(axis(2))];
  const reach = Math.max(...points.map((p) => Math.hypot(p[0] - target[0], p[1] - target[1], p[2] - target[2])));
  const scale = Math.min(CLOSEST_FIT, clampScale(Math.min(s.width, s.height) / 2 / (reach + MARGIN)));
  Object.assign(spatialSession(s), { target, scale });
  return true;
}

function fitAll(s: EditorState) {
  const goals = getLevel(s.level)?.goals ?? [];
  const points = [...s.design.parts, ...goals].map((item): Vec3 => [item.x, item.y, item.z ?? 0]);
  return frame(s, points) || resetSpatialView(s);
}

/** The view buttons for the 3D camera. False leaves the action to the flat editor. */
export function spatialViewAction(s: EditorState, action: ViewAction): boolean {
  const session = spatialSession(s);
  if (action === 'zoom-in') session.scale = clampScale(session.scale * 1.25);
  else if (action === 'zoom-out') session.scale = clampScale(session.scale * 0.8);
  else if (action === 'zoom-reset') fitAll(s);
  else if (action === 'fit-selection') {
    const chosen = s.design.parts.filter((part) => part.id === s.selected || s.selectedIds.has(part.id));
    frame(
      s,
      chosen.map((part) => [part.x, part.y, part.z ?? 0]),
    );
  } else if (action === 'orbit' || action === 'reset-orientation') {
    const { view, yaw, pitch } = DEFAULT_SPATIAL_VIEW;
    Object.assign(session, { view, yaw, pitch });
    saveSpatialView(session);
  } else if (action === 'reset-view') resetSpatialView(s);
  else return false;
  s.invalidate();
  return true;
}

/** Dragging the compass turns the camera. The board follows the pointer from here. */
export function pressCompass(s: EditorState, e: PointerEvent) {
  const session = spatialSession(s);
  if (session.drag || session.fingers.size) return;
  e.preventDefault();
  finishSpatialPointer(s, false);
  session.view = 'perspective';
  s.board.setPointerCapture(e.pointerId);
  session.drag = { mode: 'orbit', pointer: e.pointerId, x: e.clientX, y: e.clientY };
  s.invalidate();
}

const TURN = Math.PI / 2;
/** The camera in the compass's frame: north is away from the default view, and up is up. */
export function compassView({ view, yaw, pitch }: Pick<SpatialSession, 'view' | 'yaw' | 'pitch'>) {
  const fixed = { front: [0, 0], top: [0, -TURN], side: [-TURN, 0] };
  const [turn, tilt] = view === 'perspective' ? [-yaw, -pitch] : fixed[view];
  return { orbit: true, yaw: turn, pitch: tilt, roll: 0 };
}
