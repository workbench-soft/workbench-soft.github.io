// Generated from src/paint/engine/liquify-layer-transaction.ts. Do not edit directly.
export function createLiquifyLayerTransaction(session, target) {
  let current = session;
  let phase = 'editing';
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
        const count = current.apply(target.collect ?? (() => {}));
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
    dab(brush) {
      return edit()?.dab(brush) ?? null;
    },
    stroke: {
      begin(point, brush) {
        return edit()?.stroke.begin(point, brush) ?? null;
      },
      move(point) {
        return edit()?.stroke.move(point) ?? null;
      },
      finish() {
        return edit()?.stroke.finish() ?? null;
      },
      discard() {
        edit()?.stroke.discard();
      },
    },
    setBefore(show) {
      edit()?.setBefore(show);
    },
    apply,
    cancel,
  };
}
