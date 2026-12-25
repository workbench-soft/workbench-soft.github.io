import type { DocumentV3Snapshot } from './document-v3-read';
import { advanceCombinedHistory } from './room-v3-combined-history-advance';
import { planCombinedHistory, type StoredV3Histories } from './room-v3-combined-history-plan';
import type { RoomV3RasterDraft } from './room-v3-raster-draft';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3SessionView } from './room-v3-session-view';
import type { V3UnsentStep } from './room-v3-session-queue';

type Point = { histories: StoredV3Histories; snapshot: DocumentV3Snapshot; revision: number };
type Reached = { base: DocumentV3Snapshot; ids: string[]; point: Point };

/** The history as it will be once each unsent stroke is saved, for Undo without a connection. */
export function createV3LocalHistory({ journal, identity, queue }: V3SessionResources, view: V3SessionView) {
  const { memberId } = identity;
  let reached: Reached | undefined;
  function advance(
    { histories, snapshot, revision }: Point,
    { id, layerId, patch, mode, before }: V3UnsentStep,
  ): Point {
    const { epoch } = snapshot.raster;
    const operation = { id, author: memberId, epoch, layerId, kind: 'patch' as const, patch };
    // The history reads only who saves the stroke and on which revision.
    const draft = { memberId, commit: { epoch, expectedRevision: revision } } as RoomV3RasterDraft;
    const value = { basis: snapshot, draft, operation, assets: new Map() };
    const next = advanceCombinedHistory(
      histories,
      { kind: 'raster', value },
      mode,
      mode === 'edit' ? before : undefined,
    );
    const raster = { ...snapshot.raster, operations: [...snapshot.raster.operations, operation] };
    return {
      histories: {
        correction: next.correction ?? histories.correction,
        raster: next.raster ?? histories.raster,
        layers: next.layers ?? histories.layers,
      },
      snapshot: { ...snapshot, raster },
      revision: revision + 1,
    };
  }
  /** Null while the history can't be known, such as behind a correction that waits for its answer. */
  async function reach(): Promise<Point | null> {
    const steps = await queue.steps();
    const confirmed = view.confirmed();
    if (!steps || !confirmed || confirmed.state.member.role === 'viewer') return null;
    const base = confirmed.projection.snapshot;
    // The saved histories follow a moment after the document.
    const landed = new Set(base.raster.operations.map(({ id }) => id));
    if (steps.some(({ id }) => landed.has(id))) return null;
    const ids = steps.map(({ id }) => id);
    const known = steps.length && reached?.base === base && reached.ids.every((id, index) => id === ids[index]);
    let point = known
      ? reached!.point
      : { histories: await journal.histories(), snapshot: base, revision: confirmed.state.revision };
    try {
      for (const step of steps.slice(known ? reached!.ids.length : 0)) point = advance(point, step);
    } catch {
      return null;
    }
    reached = { base, ids, point };
    return point;
  }
  async function next(direction: 'undo' | 'redo') {
    const point = await reach();
    return point && planCombinedHistory(point.histories, point.snapshot, memberId, point.revision, direction);
  }
  return {
    /** `local` counts only strokes, which are all that a disconnected room can take back. */
    async availability() {
      const undo = await next('undo');
      const redo = await next('redo');
      const local = { canUndo: undo?.kind === 'raster', canRedo: redo?.kind === 'raster' };
      return { canUndo: !!undo, canRedo: !!redo, local };
    },
    async stroke(direction: 'undo' | 'redo') {
      const selected = await next(direction);
      return selected?.kind === 'raster' ? selected.plan : null;
    },
  };
}
