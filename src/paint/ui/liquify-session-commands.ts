import type { LiquifyBrush } from '../engine/liquify-stroke.js';
import { defaultLiquifyBrush, normalizeLiquifyBrush } from './liquify-brush-settings.js';

type Phase = 'editing' | 'applying' | 'prepared' | 'closed';
export type LiquifySessionCommands = {
  readonly phase: Phase;
  setBefore(show: boolean): void;
  apply(): Promise<boolean>;
  cancel(): boolean;
};
type Preview = { finish(): void; reset(): void; dispose(): void };

export function createLiquifySessionCommands(session: LiquifySessionCommands, preview: Preview, changed: () => void) {
  let brush: LiquifyBrush = { ...defaultLiquifyBrush };
  const status = { before: false, busy: false, disposed: false, error: false, inputFailed: false };
  const ready = () => !status.disposed && !status.busy && !status.inputFailed;
  const editing = () => ready() && session.phase === 'editing';
  const applicable = () => ready() && (session.phase === 'editing' || session.phase === 'prepared');
  const closed = () => session.phase === 'closed';
  function notify() {
    if (!status.disposed) changed();
  }
  function fail() {
    status.error = true;
    status.inputFailed ||= closed();
    notify();
  }
  function report() {
    status.inputFailed = true;
    fail();
  }
  function finish() {
    status.error = false;
    preview.finish();
    preview.reset();
    return !status.inputFailed;
  }
  function close() {
    preview.dispose();
    if (closed()) return;
    try {
      session.cancel();
    } catch {
      fail();
    }
  }
  return {
    get state() {
      return { phase: session.phase, brush: { ...brush }, ...status, canEdit: editing(), canApply: applicable() };
    },
    enabled: () => editing() && !status.before,
    report,
    setBrush(next: LiquifyBrush) {
      if (!editing()) return;
      const normalized = normalizeLiquifyBrush(next);
      if (!normalized || !finish()) return;
      brush = normalized;
      notify();
    },
    setBefore(show: boolean) {
      if (!editing() || show === status.before || !finish()) return;
      try {
        session.setBefore(show);
        status.before = show;
        notify();
      } catch {
        report();
      }
    },
    async apply() {
      if (!applicable() || !finish()) return false;
      status.busy = true;
      status.before = false;
      notify();
      try {
        return await session.apply();
      } catch {
        fail();
        return false;
      } finally {
        status.busy = false;
        if (status.disposed || closed()) close();
        notify();
      }
    },
    cancel() {
      if (status.disposed || status.busy) return;
      status.error = false;
      if (!closed()) close();
      notify();
    },
    dispose() {
      if (status.disposed) return;
      status.disposed = true;
      if (status.busy) preview.dispose();
      else close();
    },
  };
}
