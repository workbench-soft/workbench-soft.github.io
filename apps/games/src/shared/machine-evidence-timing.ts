export function positiveTick(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
}

export function validTiming(value: Record<string, unknown>): boolean {
  const { minDuration, maxDuration, minDelay, maxDelay, minTick, maxTick } = value;
  for (const item of [minDuration, maxDuration, minDelay, maxDelay, minTick, maxTick]) {
    if (item !== undefined && !positiveTick(item)) return false;
  }
  return (
    (minDuration === undefined || maxDuration === undefined || Number(minDuration) <= Number(maxDuration)) &&
    (minDelay === undefined || maxDelay === undefined || Number(minDelay) <= Number(maxDelay)) &&
    (minTick === undefined || maxTick === undefined || Number(minTick) <= Number(maxTick))
  );
}

// All arrays are sorted by episode start tick. Keep every viable prefix
// rather than greedily choosing the earliest event: a later prefix may be
// the only one within the next event's maximum delay.
export function matchesTimedSequence<T extends { tick: number }, P extends { minDelay?: number; maxDelay?: number }>(
  events: readonly T[],
  sequence: readonly P[],
  matches: (event: T, pattern: P, index: number) => boolean,
): boolean {
  if (!sequence.some((pattern) => pattern.minDelay !== undefined || pattern.maxDelay !== undefined)) {
    let next = 0;
    let previousTick = 0;
    for (let i = 0; i < events.length && next < sequence.length; i++) {
      if (events[i].tick <= previousTick || !matches(events[i], sequence[next], i)) continue;
      previousTick = events[i].tick;
      next++;
    }
    return next === sequence.length;
  }
  let previous: number[] = [];
  for (let index = 0; index < sequence.length; index++) {
    const pattern = sequence[index];
    const next: number[] = [];
    let left = 0;
    const min = pattern.minDelay ?? 1;
    const max = pattern.maxDelay ?? Number.MAX_SAFE_INTEGER;
    for (let i = 0; i < events.length; i++) {
      const event = events[i];
      if (!matches(event, pattern, i)) continue;
      if (index > 0) {
        while (left < previous.length && previous[left] < event.tick - max) left++;
        if (left === previous.length || previous[left] > event.tick - min) continue;
      }
      next.push(event.tick);
    }
    if (!next.length) return false;
    previous = next;
  }
  return previous.length > 0;
}

export function matchesDuration(
  pattern: { minDuration?: number; maxDuration?: number },
  start: number,
  end: number | undefined,
  observedTick: number | undefined,
): boolean {
  const duration = (end ?? start) - start + 1;
  return (
    duration >= (pattern.minDuration ?? 1) &&
    (pattern.maxDuration === undefined ||
      (end !== undefined && observedTick !== undefined && end < observedTick && duration <= pattern.maxDuration))
  );
}
