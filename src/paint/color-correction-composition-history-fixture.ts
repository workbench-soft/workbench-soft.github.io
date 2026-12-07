import { vi } from 'vitest';
import { createHistory } from './engine/history';
import {
  createCompositionCorrectionSession,
  type CompositionCorrectionState,
} from './engine/color-correction-composition-session';
import type { CorrectionStack } from './engine/color-correction-stack';

type Snapshot = CompositionCorrectionState & { activeId: number; layers: { canvas: object }[] };
type Prepare = (next: Snapshot, guard: () => void) => Promise<CorrectionStack | undefined>;

export function compositionHistoryFixture() {
  const canvas = {};
  const history = createHistory<Snapshot>();
  let state: Snapshot = { width: 2, height: 2, activeId: 1, revision: Symbol(), layers: [{ canvas }] };
  const prepare = vi.fn(async (next: Snapshot, guard: () => void) => {
    guard();
    return next.compositionCorrection;
  });
  const commit = vi.fn((before: Snapshot, next: Snapshot) => {
    history.remember(before, () => {});
    state = { ...next, revision: Symbol() };
  });

  return {
    canvas,
    history,
    prepare,
    commit,
    get state() {
      return state;
    },
    open(render: Prepare = prepare) {
      const before = state;
      return createCompositionCorrectionSession(before, {
        assertCurrent() {
          if (state !== before) throw new Error('Correction target changed.');
        },
        prepare: render,
        commit,
      });
    },
    undo() {
      const change = history.undo(() => state);
      if (change) state = change.state;
    },
    redo() {
      const change = history.redo(() => state);
      if (change) state = change.state;
    },
    invalidate() {
      state = { ...state, revision: Symbol() };
    },
  };
}
