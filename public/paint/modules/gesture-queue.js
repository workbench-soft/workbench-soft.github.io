// Generated from src/paint/engine/gesture-queue.ts. Do not edit directly.
export function createGestureQueue(request, cancel, consume) {
  let frame = null;
  let pending = [];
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
  function enqueue(events, keepAll) {
    if (keepAll) pending.push(...events);
    else pending = events.slice(-1);
    if (frame === null) frame = request(flush);
  }
  return { enqueue, flush, discard };
}
