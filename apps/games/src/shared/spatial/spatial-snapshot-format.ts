import type { Body } from '../machine.ts';
import { captureSensorFlags } from './spatial-sensor-state.ts';
import { captureSignalExtras, SIGNAL_EXTRA_BYTES, validateSignalExtras } from './spatial-signal-snapshot.ts';

// Versioned envelope: header, active/history flags, live switch/provenance rows, then Rapier bytes.
const FORMAT = 2;
const HEADER = 3;

export function packSpatialSnapshot(items: Body[], solver: Uint8Array): Uint8Array {
  const flags = captureSensorFlags(items);
  const extras = captureSignalExtras(items);
  const bytes = new Uint8Array(HEADER + flags.length + extras.length + solver.length);
  bytes[0] = FORMAT;
  new DataView(bytes.buffer).setUint16(1, flags.length, true);
  bytes.set(flags, HEADER);
  bytes.set(extras, HEADER + flags.length);
  bytes.set(solver, HEADER + flags.length + extras.length);
  return bytes;
}

export function unpackSpatialSnapshot(items: Body[], bytes: Uint8Array) {
  if (bytes.length <= HEADER || bytes[0] !== FORMAT) throw Error('Unsupported spatial snapshot format');
  const count = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint16(1, true);
  const end = HEADER + count * (1 + SIGNAL_EXTRA_BYTES);
  if (count !== items.length || bytes.length <= end) throw Error('Invalid spatial snapshot size');
  const flags = bytes.subarray(HEADER, HEADER + count);
  if (flags.some((flag) => flag !== 0 && flag !== 2 && flag !== 3)) throw Error('Invalid spatial sensor snapshot');
  const extras = bytes.subarray(HEADER + count, end);
  validateSignalExtras(items, extras);
  return { flags, extras, solver: bytes.subarray(end) };
}
