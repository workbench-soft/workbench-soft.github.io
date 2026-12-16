import { BUTTON_PULSE_TICKS, remainingPulseTicks, restorePulseButton } from '../machine-button-pulse.ts';
import { PARTS, type Body, type Kind } from '../machine.ts';
import { spatialRegisterSamples } from './spatial-register-state.ts';
import { spatialSensorState } from './spatial-sensor-state.ts';

// Each sorted part has one byte for its manual switch, flashlight, pulse countdown or pending register sample and two uint16 source indices.
// Zero means absent; sources need not be high (e.g. NOT, XOR, NAND or NOR).
export const SIGNAL_EXTRA_BYTES = 5;
const sorted = (items: Body[]) => items.toSorted((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

const hasSwitch = (kind: Kind) => PARTS[kind].signal === 'manual' || PARTS[kind].light?.mode === 'torch';

export function captureSignalExtras(items: Body[]): Uint8Array {
  const parts = sorted(items);
  const indices = new Map(parts.map((part, index) => [part.id, index + 1]));
  const { provenance } = spatialSensorState(items);
  const samples = spatialRegisterSamples(items);
  const bytes = new Uint8Array(parts.length * SIGNAL_EXTRA_BYTES);
  const view = new DataView(bytes.buffer);
  parts.forEach((part, index) => {
    const offset = index * SIGNAL_EXTRA_BYTES;
    if (hasSwitch(part.kind) && part.switchOn !== undefined) {
      bytes[offset] = part.switchOn ? 2 : 1;
    } else if (PARTS[part.kind].signal === 'button') {
      bytes[offset] = remainingPulseTicks(items, part.id);
    } else if (PARTS[part.kind].signal === 'register') {
      bytes[offset] = samples.has(part.id) ? 1 : 0;
    }
    const sources = provenance.get(part.id) ?? [];
    if (sources.length > 2) throw Error('Unsupported spatial signal fan-in');
    sources.forEach((source, i) => view.setUint16(offset + 1 + i * 2, indices.get(source.id) ?? 0, true));
  });
  return bytes;
}

export function validateSignalExtras(items: Body[], bytes: Uint8Array) {
  if (bytes.length !== items.length * SIGNAL_EXTRA_BYTES) throw Error('Invalid spatial signal snapshot');
  const parts = sorted(items);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let index = 0; index < parts.length; index++) {
    const offset = index * SIGNAL_EXTRA_BYTES;
    const manual = bytes[offset];
    const a = view.getUint16(offset + 1, true);
    const b = view.getUint16(offset + 3, true);
    const signal = PARTS[parts[index].kind].signal;
    if (signal === 'button') {
      if (manual > BUTTON_PULSE_TICKS) throw Error('Invalid spatial button snapshot');
    } else if (signal === 'register') {
      if (manual > 1) throw Error('Invalid spatial register snapshot');
    } else if (manual > 2 || (manual && !hasSwitch(parts[index].kind))) {
      throw Error('Invalid spatial switch snapshot');
    }
    if (a > parts.length || b > parts.length || a === index + 1 || b === index + 1 || (b && (!a || a === b))) {
      throw Error('Invalid spatial signal provenance');
    }
  }
}

export function restoreSignalExtras(items: Body[], bytes: Uint8Array) {
  const parts = sorted(items);
  const { provenance } = spatialSensorState(items);
  provenance.clear();
  const samples = spatialRegisterSamples(items);
  samples.clear();
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  parts.forEach((part, index) => {
    const offset = index * SIGNAL_EXTRA_BYTES;
    const manual = bytes[offset];
    if (hasSwitch(part.kind)) {
      if (manual) part.switchOn = manual === 2;
      else delete part.switchOn;
    } else if (PARTS[part.kind].signal === 'button') {
      restorePulseButton(items, part.id, manual);
    } else if (PARTS[part.kind].signal === 'register' && manual) {
      samples.add(part.id);
    }
    const a = view.getUint16(offset + 1, true);
    const b = view.getUint16(offset + 3, true);
    if (a) provenance.set(part.id, b ? [parts[a - 1], parts[b - 1]] : [parts[a - 1]]);
  });
}
