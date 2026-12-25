import { spawnedKind } from '../shared/machine-spawned.ts';
import { readFramePose, type FramePose } from '../shared/machine-space-frame.ts';
import type { EditorState } from './state.ts';

/**
 * A projectile or a slice of toast exists only during a run, so the first
 * frame that carries its pose adds it to the scene. The next reset rebuilds the scene from the design without it.
 */
export function adoptShots(s: EditorState, live: readonly FramePose[]) {
  for (const pose of live) {
    const [id] = pose;
    const kind = s.targets.has(id) ? undefined : spawnedKind(id, (parent) => s.current.get(parent)?.kind);
    if (!kind) continue;
    const part = { id, kind, ...readFramePose(pose) };
    s.current.set(id, { ...part });
    s.targets.set(id, { ...part });
  }
}
