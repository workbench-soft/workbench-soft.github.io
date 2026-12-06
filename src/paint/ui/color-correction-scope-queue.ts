import type { ScopeReply, ScopeResult, ScopeView, ScopeWork } from './color-correction-scope-job';

// Keep only one executing request and the most recent waiting view.
export function createLatestScopeQueue(
  dispatch: (work: ScopeWork) => void,
  deliver: (view: ScopeView, result: ScopeResult | null) => void,
) {
  let active: ScopeWork | undefined;
  let waiting: ScopeWork | undefined;
  let nextId = 0;
  let closed = false;
  function pump() {
    if (closed || active || !waiting) return;
    active = waiting;
    waiting = undefined;
    dispatch(active);
  }
  return {
    request(view: ScopeView) {
      if (closed) return;
      waiting = { id: ++nextId, view };
      pump();
    },
    receive(reply: ScopeReply) {
      if (closed || active?.id !== reply.id) return;
      const completed = active;
      active = undefined;
      if (!waiting) deliver(completed.view, reply.result);
      pump();
    },
    current: () => active,
    dispose() {
      closed = true;
      active = waiting = undefined;
    },
  };
}
