export type TimerDefinition = Readonly<{ id: string; durationTicks: number }>;
export type TimerClock = Map<string, number>;

/** Remaining ticks after the current simulation step. A missing entry means low input. */
export function tickTimer(clock: TimerClock, timer: TimerDefinition, high: boolean): boolean {
  if (!high) {
    clock.delete(timer.id);
    return false;
  }
  const previous = clock.get(timer.id);
  const remaining = previous === undefined ? timer.durationTicks : Math.max(0, previous - 1);
  clock.set(timer.id, remaining);
  return remaining === 0;
}

function sortedTimers(timers: readonly TimerDefinition[]): TimerDefinition[] {
  const sorted = timers.toSorted((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const [index, timer] of sorted.entries()) {
    if (
      !Number.isInteger(timer.durationTicks) ||
      timer.durationTicks < 0 ||
      timer.durationTicks > 65534 ||
      (index > 0 && sorted[index - 1].id === timer.id)
    ) {
      throw Error('Invalid spatial timer definition');
    }
  }
  return sorted;
}

/** Stable rows in ID order: 0 is absent, 1 is active, and larger values encode pending ticks. */
export function packTimerClock(timers: readonly TimerDefinition[], clock: ReadonlyMap<string, number>): Uint8Array {
  const sorted = sortedTimers(timers);
  const bytes = new Uint8Array(sorted.length * 2);
  const view = new DataView(bytes.buffer);
  for (const [index, timer] of sorted.entries()) {
    const remaining = clock.get(timer.id);
    if (remaining === undefined) continue;
    if (!Number.isInteger(remaining) || remaining < 0 || remaining > timer.durationTicks) {
      throw Error('Invalid spatial timer clock');
    }
    view.setUint16(index * 2, remaining + 1, true);
  }
  return bytes;
}

/** Validate all rows before returning a new clock; never partially restore a live clock. */
export function unpackTimerClock(timers: readonly TimerDefinition[], bytes: Uint8Array): TimerClock {
  const sorted = sortedTimers(timers);
  if (bytes.length !== sorted.length * 2) throw Error('Invalid spatial timer snapshot size');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const clock: TimerClock = new Map();
  for (const [index, timer] of sorted.entries()) {
    const value = view.getUint16(index * 2, true);
    if (value > timer.durationTicks + 1) throw Error('Invalid spatial timer snapshot row');
    if (value) clock.set(timer.id, value - 1);
  }
  return clock;
}
