import { validateCompositionStack } from './color-correction-composition-stack.js';
import type { CorrectionStack } from './color-correction-stack.js';

export type CompositionCorrectionState = {
  width: number;
  height: number;
  revision: symbol;
  compositionCorrection?: CorrectionStack;
};

type CommitPorts<S, P> = {
  assertCurrent(): void;
  prepare(next: S, assertCurrent: () => void): Promise<P>;
  // Synchronous, atomic publication: install the result and remember before once,
  // or restore the previous document and display if publication fails.
  commit(before: S, next: S, prepared: P): void;
};

export function withCompositionCorrection<S extends CompositionCorrectionState>(
  state: S,
  correction?: CorrectionStack,
): S {
  return {
    ...state,
    compositionCorrection: correction === undefined ? undefined : validateCompositionStack(correction, state),
  };
}

// No private history stack: the caller publishes through the existing document history.
export function createCompositionCorrectionSession<S extends CompositionCorrectionState, P>(
  before: S,
  ports: CommitPorts<S, P>,
) {
  let closed = false;
  let applying = false;
  function assertCurrent() {
    if (closed) throw new Error('Correction session closed.');
    ports.assertCurrent();
  }

  return {
    async apply(correction?: CorrectionStack) {
      if (applying) throw new Error('Correction session busy.');
      assertCurrent();
      const next = withCompositionCorrection(before, correction);
      if (JSON.stringify(next.compositionCorrection) === JSON.stringify(before.compositionCorrection)) {
        closed = true;
        return false;
      }
      applying = true;
      try {
        const prepared = await ports.prepare(next, assertCurrent);
        assertCurrent();
        ports.commit(before, next, prepared);
        closed = true;
        return true;
      } finally {
        applying = false;
      }
    },
    cancel() {
      closed = true;
    },
  };
}
