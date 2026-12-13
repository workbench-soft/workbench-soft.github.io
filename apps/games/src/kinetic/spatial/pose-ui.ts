import { h, render } from 'preact';
import { SpatialPosePanel } from '../../components/kinetic/SpatialPosePanel.tsx';
import { partName } from '../part-name.ts';
import { locked } from '../../shared/machine-levels.ts';
import { el } from '../dom.ts';
import { canEditScene } from '../scene-edit-guard.ts';
import { selectionCount } from '../selection-state.ts';
import type { EditorState } from '../state.ts';
import { quatFromAngle } from '../../shared/machine-space.ts';
import { preciseSaveReason } from '../precise-submit.ts';
import { readSaveStatus } from '../save-status-state.ts';
import { applySpatialPose } from './pose-submit.ts';
import { facing, heightOf, type Pose } from './inspector-fields.ts';
import { FLOOR_Y } from './session.ts';
import { spatialCopy } from './spatial-copy.ts';

const rendered = new WeakMap<EditorState, string>();

/** Renders the spatial pose fields where the planar precise panel sits. */
export function updateSpatialPose(s: EditorState) {
  const part = s.design.parts.find((p) => p.id === s.selected);
  const pose: Pose | null = part ? { x: part.x, y: part.y, z: part.z ?? 0, q: part.q ?? quatFromAngle(part.a) } : null;
  const enabled = !!part && selectionCount(s) <= 1 && !locked(part.id) && canEditScene(s) && !s.running;
  const copy = spatialCopy();
  const summary =
    part && pose
      ? copy.describe(partName(part.kind, copy.lang), heightOf(pose, FLOOR_Y), Math.round(pose.z), facing(pose.q))
      : '';
  const saveBlocked = enabled ? preciseSaveReason(s, readSaveStatus(s), copy.lang) : '';
  const key = JSON.stringify([part, enabled, saveBlocked, s.gridStep, copy.lang]);
  if (rendered.get(s) === key) return;
  rendered.set(s, key);
  render(
    h(SpatialPosePanel, {
      key: part?.id ?? '',
      pose,
      summary,
      enabled,
      saveBlocked,
      gridStep: s.gridStep || 12,
      locale: copy.lang,
      onApply: (next) => !!part && applySpatialPose(s, part, next, copy.lang),
    }),
    el('precise-panel'),
  );
}
