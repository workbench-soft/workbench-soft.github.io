import { LIMIT, PARTS, type Kind } from './machine.ts';

import { weldPorts, type WeldPort } from './machine-weld-ports.ts';
import { cablePorts, type CablePort } from './machine-cable-ports.ts';
import { springPort, type SpringPort } from './machine-spring-ports.ts';
import { isStatefulSignal } from './machine-stateful-kinds.ts';
import { pneumaticPorts, type PneumaticPort } from './machine-pneumatic-ports.ts';

export const PORT_SCHEMA_VERSION = 1;
export const SIGNAL_FAN_OUT = 16;
export type SignalPort = Readonly<{
  id: 'signal-in' | 'signal-out' | 'set' | 'reset';
  channel: 'wire';
  direction: 'input' | 'output';
  capacity: number;
}>;
export type MechanicalPort = Readonly<{
  id: 'axle';
  channel: 'gear' | 'belt';
  direction: 'bidirectional';
}>;
export type RackPort = Readonly<{
  id: 'rack';
  channel: 'gear';
  direction: 'bidirectional';
  capacity: 1;
}>;
export type PartPort = SignalPort | MechanicalPort | CablePort | SpringPort | RackPort | PneumaticPort | WeldPort;

// IDs are stable within a part, not globally unique. Named latch ports are
// persisted explicitly; ordinary signal links retain implicit endpoints.
export function signalInputCapacity(kind: Kind): number {
  const signal = PARTS[kind].signal;
  if (!signal || signal === 'sensor' || signal === 'clock' || signal === 'manual' || signal === 'button') return 0;
  if (PARTS[kind].winch?.payout || PARTS[kind].releaseLatch) return 1;
  if (signal === 'setReset') return 2;
  if (signal === 'register' || signal === 'not' || PARTS[kind].timerTicks !== undefined || isStatefulSignal(signal))
    return 1;
  return signal === 'and' || signal === 'or' || signal === 'xor' || signal === 'nand' || signal === 'nor' ? 2 : LIMIT;
}

export function hasSignalOutput(kind: Kind): boolean {
  const signal = PARTS[kind].signal;
  return !!signal && signal !== 'actuator';
}

export function mechanicalChannel(kind: Kind): MechanicalPort['channel'] | undefined {
  return PARTS[kind].transmission ?? (kind === 'wheel' ? 'belt' : undefined);
}

export function partPorts(kind: Kind): readonly PartPort[] {
  const ports: PartPort[] = [];
  const capacity = signalInputCapacity(kind);
  if (PARTS[kind].signal === 'setReset') {
    ports.push({ id: 'set', channel: 'wire', direction: 'input', capacity: 1 });
    ports.push({ id: 'reset', channel: 'wire', direction: 'input', capacity: 1 });
  } else if (capacity) ports.push({ id: 'signal-in', channel: 'wire', direction: 'input', capacity });
  if (hasSignalOutput(kind)) {
    ports.push({ id: 'signal-out', channel: 'wire', direction: 'output', capacity: SIGNAL_FAN_OUT });
  }
  const channel = mechanicalChannel(kind);
  if (channel) ports.push({ id: 'axle', channel, direction: 'bidirectional' });
  if (PARTS[kind].rack) ports.push({ id: 'rack', channel: 'gear', direction: 'bidirectional', capacity: 1 });
  return [...ports, ...cablePorts(kind), ...weldPorts(kind), springPort(kind), ...pneumaticPorts(kind)];
}
