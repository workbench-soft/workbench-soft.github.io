import type { Body } from '../machine.ts';
import { captureStatefulSignals, statefulSignalBytes, unpackStatefulSignals } from './spatial-stateful-snapshot.ts';
import { captureSensorFlags } from './spatial-sensor-state.ts';
import { captureSignalExtras, SIGNAL_EXTRA_BYTES, validateSignalExtras } from './spatial-signal-snapshot.ts';
import { packTimerClock, unpackTimerClock } from './spatial-timer-clock.ts';
import { spatialTimerClock, spatialTimerDefinitions, validateTimerFlags } from './spatial-timer-state.ts';

// Versioned envelope: header, flags, switch/provenance rows, timer rows, signal memory, then Rapier bytes.
const FORMAT = 4;
const HEADER = 3;

export function packSpatialSnapshot(items: Body[], solver: Uint8Array): Uint8Array {
  const flags = captureSensorFlags(items);
  const extras = captureSignalExtras(items);
  const timers = packTimerClock(spatialTimerDefinitions(items), spatialTimerClock(items));
  const endExtras = HEADER + flags.length + extras.length;
  const memory = captureStatefulSignals(items);
  const bytes = new Uint8Array(endExtras + timers.length + memory.length + solver.length);
  bytes[0] = FORMAT;
  new DataView(bytes.buffer).setUint16(1, flags.length, true);
  bytes.set(flags, HEADER);
  bytes.set(extras, HEADER + flags.length);
  bytes.set(timers, endExtras);
  const endTimers = endExtras + timers.length;
  bytes.set(memory, endTimers);
  bytes.set(solver, endTimers + memory.length);
  return bytes;
}

export function unpackSpatialSnapshot(items: Body[], bytes: Uint8Array) {
  if (bytes.length <= HEADER || bytes[0] !== FORMAT) throw Error('Unsupported spatial snapshot format');
  const count = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint16(1, true);
  const definitions = spatialTimerDefinitions(items);
  const endExtras = HEADER + count * (1 + SIGNAL_EXTRA_BYTES);
  const endTimers = endExtras + definitions.length * 2;
  const end = endTimers + statefulSignalBytes(items);
  if (count !== items.length || bytes.length <= end) throw Error('Invalid spatial snapshot size');
  const flags = bytes.subarray(HEADER, HEADER + count);
  if (flags.some((flag) => flag !== 0 && flag !== 2 && flag !== 3)) throw Error('Invalid spatial sensor snapshot');
  const extras = bytes.subarray(HEADER + count, endExtras);
  validateSignalExtras(items, extras);
  const clock = unpackTimerClock(definitions, bytes.subarray(endExtras, endTimers));
  validateTimerFlags(items, flags, clock);
  const memory = unpackStatefulSignals(items, bytes.subarray(endTimers, end));
  return { flags, extras, clock, memory, solver: bytes.subarray(end) };
}
