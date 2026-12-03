export function createGestureQueue<T>(
  request: (callback: () => void) => number,
  cancel: (frame: number) => void,
  consume: (batch: T[]) => void,
) {
  let frame: number | null = null;
  let pending: T[] = [];
  function flush() {
    if (frame !== null) cancel(frame);
    frame = null;
    const batch = pending;
    pending = [];
    if (batch.length) consume(batch);
  }
  function discard() {
    if (frame !== null) cancel(frame);
    frame = null;
    pending = [];
  }
  function enqueue(events: readonly T[], keepAll: boolean) {
    if (keepAll) pending.push(...events);
    else pending = events.slice(-1);
    if (frame === null) frame = request(flush);
  }
  return { enqueue, flush, discard };
}
