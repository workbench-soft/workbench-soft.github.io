export type ColorWork<V> = { id: number; view: V };
export type ColorReply<R> = { id: number; result: R | null };

// One executing request and at most one newer waiting view.
export function createLatestColorQueue<V, R>(
  dispatch: (work: ColorWork<V>) => void,
  deliver: (view: V, result: R | null) => void,
) {
  let active: ColorWork<V> | undefined;
  let waiting: ColorWork<V> | undefined;
  let nextId = 0;
  let closed = false;
  function pump() {
    if (closed || active || !waiting) return;
    active = waiting;
    waiting = undefined;
    dispatch(active);
  }
  return {
    request(view: V) {
      if (closed) return;
      waiting = { id: ++nextId, view };
      pump();
    },
    receive(reply: ColorReply<R>) {
      if (closed || active?.id !== reply.id) return;
      const completed = active;
      active = undefined;
      if (!waiting) deliver(completed.view, reply.result);
      pump();
    },
    current: () => active,
    // The queued CPU callback has not started yet; replace obsolete work without dispatching again.
    takeLatest(id: number) {
      if (closed || active?.id !== id) return undefined;
      if (waiting) {
        active = waiting;
        waiting = undefined;
      }
      return active;
    },
    dispose() {
      closed = true;
      active = waiting = undefined;
    },
  };
}
