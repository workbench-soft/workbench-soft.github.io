import { PARTS } from '../shared/machine.ts';
import { isShotId, shotParent } from '../shared/machine-shot-id.ts';
import { readFramePose, type FramePose } from '../shared/machine-space-frame.ts';
import type { EditorState } from './state.ts';

/**
 * A launcher's projectile exists only during a run, so the first frame that
 * carries its `<parent>-shot` pose adds it to the scene with the parent's
 * shot kind. The next reset rebuilds the scene from the design without it.
 */
export function adoptShots(s: EditorState, live: readonly FramePose[]) {
  for (const pose of live) {
    const [id] = pose;
    if (s.targets.has(id) || !isShotId(id)) continue;
    const parent = s.current.get(shotParent(id));
    const kind = parent && PARTS[parent.kind].launcher?.shot;
    if (!kind) continue;
    const part = { id, kind, ...readFramePose(pose) };
    s.current.set(id, { ...part });
    s.targets.set(id, { ...part });
  }
}
