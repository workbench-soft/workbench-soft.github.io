import type { createLiquifySession, LiquifyCommitPatch } from './liquify-session.js';
import type { LiquifyDab } from './liquify-dab.js';
import type { LiquifyBrush } from './liquify-stroke.js';
import type { RetouchPoint } from './retouch-stroke.js';

type Session = ReturnType<typeof createLiquifySession>;
type Target = {
  assertCurrent(): void;
  collect?: (patch: LiquifyCommitPatch) => void;
  commit(assertCurrent: () => void): Promise<void>;
};
type Phase = 'editing' | 'applying' | 'prepared' | 'closed';

// The preview is detached from the document. The owner must discard it on
// Cancel and publish it only through one guarded layer/history transaction.
export function createLiquifyLayerTransaction(session: Session, target: Target) {
  let current: Session | null = session;
  let phase: Phase = 'editing';

  function edit() {
    if (phase !== 'editing') return null;
    target.assertCurrent();
    return current;
  }

  async function apply() {
    if (phase === 'closed' || phase === 'applying') return false;
    const prepared = phase === 'prepared';
    let staged = prepared;
    phase = 'applying';
    try {
      target.assertCurrent();
      if (!prepared) {
        const count = current!.apply(target.collect ?? (() => {}));
        current = null;
        if (!count) {
          phase = 'closed';
          return false;
        }
        staged = true;
      }
      await target.commit(() => target.assertCurrent());
      phase = 'closed';
      return true;
    } catch (error) {
      current = null;
      phase = staged ? 'prepared' : 'closed';
      throw error;
    }
  }

  function cancel() {
    if (phase === 'closed' || phase === 'applying') return false;
    try {
      current?.cancel();
      return true;
    } finally {
      current = null;
      phase = 'closed';
    }
  }

  return {
    get phase() {
      return phase;
    },
    dab(brush: LiquifyDab) {
      return edit()?.dab(brush) ?? null;
    },
    stroke: {
      begin(point: RetouchPoint, brush: LiquifyBrush) {
        return edit()?.stroke.begin(point, brush) ?? null;
      },
      move(point: RetouchPoint) {
        return edit()?.stroke.move(point) ?? null;
      },
      finish() {
        return edit()?.stroke.finish() ?? null;
      },
      discard() {
        edit()?.stroke.discard();
      },
    },
    setBefore(show: boolean) {
      edit()?.setBefore(show);
    },
    apply,
    cancel,
  };
}
