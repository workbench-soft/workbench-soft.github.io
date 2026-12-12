import type { Body } from '../machine.ts';
import { captureSensorFlags } from './spatial-sensor-state.ts';

// Versioned envelope: format byte, little-endian part count, one signal-state byte per sorted ID,
// then the unmodified Rapier snapshot. The spatial engine version guards old persisted runs.
const FORMAT = 1;
const HEADER = 3;

export function packSpatialSnapshot(items: Body[], solver: Uint8Array): Uint8Array {
  const flags = captureSensorFlags(items);
  const bytes = new Uint8Array(HEADER + flags.length + solver.length);
  bytes[0] = FORMAT;
  new DataView(bytes.buffer).setUint16(1, flags.length, true);
  bytes.set(flags, HEADER);
  bytes.set(solver, HEADER + flags.length);
  return bytes;
}

export function unpackSpatialSnapshot(items: Body[], bytes: Uint8Array) {
  if (bytes.length <= HEADER || bytes[0] !== FORMAT) throw Error('Unsupported spatial snapshot format');
  const count = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint16(1, true);
  if (count !== items.length || bytes.length <= HEADER + count) throw Error('Invalid spatial snapshot size');
  const flags = bytes.subarray(HEADER, HEADER + count);
  if (flags.some((flag) => flag !== 0 && flag !== 2 && flag !== 3)) throw Error('Invalid spatial sensor snapshot');
  return { flags, solver: bytes.subarray(HEADER + count) };
}
