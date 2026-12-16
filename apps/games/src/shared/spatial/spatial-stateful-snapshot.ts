import { PARTS, type Body } from '../machine.ts';
import { spatialStatefulParts, spatialStatefulRun, type StatefulRun } from './spatial-stateful-state.ts';

const CLOCK_PERIOD = 60;
const ROW = 4;
const SAMPLES = 6;

export function captureStatefulSignals(items: Body[]): Uint8Array {
  const devices = spatialStatefulParts(items);
  const { tick, memory } = spatialStatefulRun(items);
  const bytes = new Uint8Array(1 + devices.length * ROW);
  bytes[0] = tick % CLOCK_PERIOD;
  for (const [index, { id }] of devices.entries()) {
    const state = memory.get(id);
    if (!state) continue;
    const offset = 1 + index * ROW;
    bytes[offset] = (state.previous ? 1 : 0) | (state.on ? 2 : 0);
    bytes[offset + 1] = state.streak;
    bytes[offset + 2] = state.count;
    bytes[offset + 3] = Math.max(0, state.until - tick);
  }
  return bytes;
}

export function statefulSignalBytes(items: Body[]) {
  return 1 + spatialStatefulParts(items).length * ROW;
}

export function unpackStatefulSignals(items: Body[], bytes: Uint8Array): StatefulRun {
  const devices = spatialStatefulParts(items);
  const tick = bytes[0];
  if (bytes.length !== 1 + devices.length * ROW || tick >= CLOCK_PERIOD) throw Error('Invalid spatial signal clock');
  const memory: StatefulRun['memory'] = new Map();
  for (const [index, part] of devices.entries()) {
    const offset = 1 + index * ROW;
    const flags = bytes[offset];
    const streak = bytes[offset + 1];
    const count = bytes[offset + 2];
    const remaining = bytes[offset + 3];
    const { signal, countTarget = 3 } = PARTS[part.kind];
    const previous = (flags & 1) !== 0;
    const on = (flags & 2) !== 0;
    if (
      flags > 3 ||
      streak > SAMPLES ||
      (!streak && (flags || count || remaining)) ||
      (signal === 'counter' ? count > countTarget || on !== (count === countTarget) : count !== 0) ||
      (signal === 'pulse' ? remaining > SAMPLES || on !== remaining > 0 : remaining !== 0)
    ) {
      throw Error('Invalid spatial signal memory');
    }
    if (streak) memory.set(part.id, { previous, on, streak, count, until: tick + remaining });
  }
  return { tick, memory };
}
