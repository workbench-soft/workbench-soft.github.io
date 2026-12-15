import { locked } from '../../shared/machine-levels.ts';
import { moveHandles, paintMoveHandles } from './move-handles.ts';
import { updateSpatialContextTools } from './context-tools.ts';
import { canEditScene } from '../scene-edit-guard.ts';
import { enableScene } from '../scene-control.ts';
import type { EditorState } from '../state.ts';
import { cutawayEye, cutOpacity, CUT_FADE_MS, hiddenByCut, occluders } from './depth-cues.ts';
import { paintSpatialPulses } from './feedback-pulses.ts';
import { activeGhost } from './ghost.ts';
import { paintSpatialCircuitLabels } from './circuit-labels.ts';
import { paintSpatialGoals } from './goal-markers.ts';
import { paintSpatialBeams } from './light-beams.ts';
import { spatialPreviewParts } from './group-drag.ts';
import { paintHeightHandle, paintTriad, toScreen } from './overlay-2d.ts';
import type { SpatialRuntime } from './runtime.ts';
import { FLOOR_Y, spatialSession } from './session.ts';
import { bounds, type Solid } from './solid.ts';
import { partSolid } from './solids.ts';
import { runningFocus, spatialTerrainView } from './terrain-cut.ts';
import type { SpatialView } from './types.ts';

const AXIS: Record<Exclude<SpatialView, 'perspective'>, { axis: 0 | 1 | 2; sign: 1 | -1 }> = {
  front: { axis: 2, sign: 1 },
  top: { axis: 1, sign: -1 },
  side: { axis: 0, sign: 1 },
};

/** Depth range of the scene along the view, for the depth cut slider. */
function depthRange(solids: readonly Solid[], view: SpatialView) {
  if (view === 'perspective' || !solids.length) return { near: 0, far: 0 };
  const { axis, sign } = AXIS[view];
  const ends = solids.flatMap((solid) => {
    const { min, max } = bounds(solid);
    return [min[axis] * sign, max[axis] * sign];
  });
  return { near: Math.max(...ends), far: Math.min(...ends) };
}

/** One frame of a spatial mission: the 3D scene with its cues, then the corner triad and height knob. */
export function drawSpatial(s: EditorState, runtime: SpatialRuntime, now: number, reducedMotion: boolean) {
  const session = spatialSession(s);
  s.g.setTransform(s.board.width / s.width, 0, 0, s.board.height / s.height, 0, 0);
  s.g.clearRect(0, 0, s.width, s.height);
  if (!s.scene) return void enableScene(s);
  s.scene.setVisible(true);
  const camera = runtime.aimed(s);
  const { stage, seeThrough } = runtime.parts(s.scene.scene);
  const parts = [...spatialPreviewParts(s)];
  const solids = parts.map(partSolid);
  const selected = solids.find((solid) => solid.id === s.selected) ?? null;
  const preview = activeGhost(s);
  const ghost = preview?.solid ?? null;
  const focus = ghost ?? selected ?? runningFocus(s);
  const eye = cutawayEye([camera.position.x, -camera.position.y, camera.position.z], focus?.center, session.view);
  const cut = focus ? new Set(occluders(eye, focus.center, solids, new Set([focus.id]))) : new Set<string>();
  const range = depthRange(solids, session.view);
  const hidden = solids.filter((solid) => hiddenByCut(solid, session.view, session.cut, range)).map((x) => x.id);
  const refused = session.refusal && now < session.refusal.until ? session.refusal.id : '';
  if (refused) cut.add(refused);
  for (const id of session.fading.keys()) if (!cut.has(id)) session.fading.delete(id);
  for (const id of cut) if (!session.fading.has(id)) session.fading.set(id, now);
  const bodies = solids
    .filter((solid) => cut.has(solid.id) && !hidden.includes(solid.id))
    .map((solid) => ({
      solid,
      opacity: solid.id === refused ? 0.6 : cutOpacity(now - session.fading.get(solid.id)!, reducedMotion),
      refused: solid.id === refused,
    }));
  const editable = canEditScene(s) && !s.running;
  stage.update(
    FLOOR_Y,
    selected,
    preview && { solid: preview.solid, refused: !!(preview.reason || preview.refusal) },
    editable && !s.placement,
  );
  seeThrough.draw(bodies);
  const view = {
    width: s.width,
    height: s.height,
    scale: session.scale,
    ox: 0,
    oy: 0,
    yaw: 0,
    pitch: 0,
    ...spatialTerrainView(s, eye, focus),
  };
  const skip = new Set([...cut, ...hidden]);
  s.scene.render(parts, view, s.running, now, { camera, skip });
  paintSpatialCircuitLabels(s, camera, parts, solids, skip, view.terrainCut?.ids);
  paintSpatialBeams(s, camera);
  paintSpatialGoals(s, camera);
  const pulsing = paintSpatialPulses(s, camera, now, reducedMotion);
  paintTriad(s.g, camera, s.height);
  runtime.knob = null;
  runtime.moveHandles = [];
  if (selected && editable && !s.placement && !locked(selected.id)) {
    const top = toScreen(camera, [selected.center[0], bounds(selected).min[1], selected.center[2]], s.width, s.height);
    if (top.visible) runtime.knob = paintHeightHandle(s.g, top);
    runtime.moveHandles = moveHandles(camera, selected.center, s.width, s.height, runtime.knob);
    paintMoveHandles(s.g, runtime.moveHandles);
  }
  updateSpatialContextTools(s, camera, solids, runtime.knob, runtime.moveHandles);
  const fading = !reducedMotion && [...session.fading.values()].some((start) => now - start < CUT_FADE_MS);
  if (s.running || fading || refused || pulsing) s.invalidate();
}
