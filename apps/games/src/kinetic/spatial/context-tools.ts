import type { Camera } from 'three';
import type { EditorState } from '../state.ts';
import { updateContextTools } from '../context-tool-ui.ts';
import { selectionIds } from '../selection-state.ts';
import { outset, overlaps } from '../context-tool-position.ts';
import { ROTATION_TARGET_RADIUS } from '../rotation-anchor.ts';
import { quatFromAngle } from '../../shared/machine-space.ts';
import { applySpatialPose } from './pose-submit.ts';
import { STEP_DEGREES, turn } from './rotation.ts';
import { spatialSession } from './session.ts';
import { toScreen, HANDLE_RADIUS } from './overlay-2d.ts';
import { MOVE_HANDLE_RADIUS, type MoveHandle } from './move-handles.ts';
import { bounds, type Solid } from './solid.ts';

function projected(s: EditorState, camera: Camera, solid: Solid) {
  const r = Math.max(...solid.half) * 1.4 + 9;
  const box = bounds(solid);
  const limits = solid.center.map((v, i) => [Math.min(v - r, box.min[i]), Math.max(v + r, box.max[i])]);
  const points = limits[0].flatMap((x) =>
    limits[1].flatMap((y) => limits[2].map((z) => toScreen(camera, [x, y, z], s.width, s.height))),
  );
  if (points.some((p) => !p.visible)) return;
  return {
    left: Math.min(...points.map((p) => p.x)),
    right: Math.max(...points.map((p) => p.x)),
    top: Math.min(...points.map((p) => p.y)),
    bottom: Math.max(...points.map((p) => p.y)),
  };
}

function geometry(
  s: EditorState,
  camera: Camera,
  solids: Solid[],
  knob: { x: number; y: number } | null,
  moves: readonly MoveHandle[],
) {
  const selected = new Set(selectionIds(s));
  const regions = solids.filter((p) => selected.has(p.id)).map((p) => projected(s, camera, p));
  if (!regions.length || regions.some((p) => !p)) return;
  const rects = regions.filter((p) => p !== undefined);
  const area = { left: 0, top: 0, right: s.width, bottom: s.height };
  if (!rects.some((r) => overlaps(r, area))) return;
  const anchor = outset(
    {
      left: Math.min(...rects.map((r) => r.left)),
      right: Math.max(...rects.map((r) => r.right)),
      top: Math.min(...rects.map((r) => r.top)),
      bottom: Math.max(...rects.map((r) => r.bottom)),
    },
    ROTATION_TARGET_RADIUS,
  );
  const handles = [{ left: 0, right: 80, top: s.height - 80, bottom: s.height }];
  if (knob) handles.push(outset({ left: knob.x, right: knob.x, top: knob.y, bottom: knob.y }, HANDLE_RADIUS + 4));
  for (const move of moves)
    handles.push(outset({ left: move.x, right: move.x, top: move.y, bottom: move.y }, MOVE_HANDLE_RADIUS));
  return { anchor, handles };
}

function rotate(s: EditorState, direction: number) {
  const part = s.design.parts.find((p) => p.id === s.selected);
  if (!part) return;
  const view = spatialSession(s).view;
  const axis = view === 'front' ? 'z' : view === 'side' ? 'x' : 'y';
  const q = turn(part.q ?? quatFromAngle(part.a), axis, direction * STEP_DEGREES);
  applySpatialPose(s, part, { x: part.x, y: part.y, z: part.z ?? 0, q });
}

export function updateSpatialContextTools(
  s: EditorState,
  camera: Camera,
  solids: Solid[],
  knob: { x: number; y: number } | null,
  moves: readonly MoveHandle[] = [],
) {
  const session = spatialSession(s);
  updateContextTools(s, {
    geometry: s.selected && !s.running ? geometry(s, camera, solids, knob, moves) : undefined,
    blocked: () => !!session.drag || !!session.fingers.size,
    rotate: (direction) => rotate(s, direction),
  });
}
