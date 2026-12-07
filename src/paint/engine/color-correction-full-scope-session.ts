import type { ColorCorrectionPanelSession } from '../ui/color-correction-panel-types.js';
import type { ScopeResult, ScopeView } from '../ui/color-correction-scope-job.js';
import { checkedScopeTargetSize } from './color-correction-scope-target.js';

type Size = { width: number; height: number };
type Measure = (view: ScopeView, assertCurrent: () => void) => Promise<ScopeResult>;

// A commit attempt retires measurement work even if it fails and the panel stays open.
export function withFullScopeSession(
  session: ColorCorrectionPanelSession,
  size: Size,
  assertTarget: () => void,
  measure: Measure,
): ColorCorrectionPanelSession {
  let dimensions: Size;
  try {
    dimensions = checkedScopeTargetSize(size);
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return session;
  }
  let closed = false;
  let busy = false;
  let epoch = 0;
  function assertOpen() {
    if (closed) throw new Error('Correction session closed.');
    if (busy) throw new Error('Correction session busy.');
  }
  async function commit(action: () => void | Promise<void>) {
    assertOpen();
    epoch++;
    busy = true;
    try {
      await action();
      closed = true;
    } finally {
      busy = false;
    }
  }
  return {
    ...session,
    fullScope: {
      ...dimensions,
      async measure(view, signal) {
        signal.throwIfAborted();
        assertOpen();
        const id = ++epoch;
        const guard = () => {
          signal.throwIfAborted();
          if (id !== epoch) throw new Error('Scope measurement retired.');
          assertOpen();
          assertTarget();
        };
        guard();
        const result = await measure(view, guard);
        guard();
        return result;
      },
    },
    apply: (settings, enabled) => commit(() => session.apply(settings, enabled)),
    remove: () => commit(() => session.remove()),
    reorder: (direction) => commit(() => session.reorder(direction)),
    ...(session.bake ? { bake: () => commit(() => session.bake!()) } : {}),
    cancel() {
      closed = true;
      epoch++;
      session.cancel();
    },
  };
}
