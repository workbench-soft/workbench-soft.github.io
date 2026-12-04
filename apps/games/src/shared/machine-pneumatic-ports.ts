import { PARTS, type Kind } from './machine.ts';
import { AIR_FAN_OUT } from './machine-pneumatic-profile.ts';

export type PneumaticPort = Readonly<{
  id: 'air-in' | 'air-out';
  channel: 'pneumatic';
  direction: 'input' | 'output';
  capacity: number;
}>;

export function pneumaticPorts(kind: Kind): PneumaticPort[] {
  const profile = PARTS[kind].pneumatic;
  if (!profile) return [];
  const ports: PneumaticPort[] = [];
  if (profile.role !== 'source') ports.push({ id: 'air-in', channel: 'pneumatic', direction: 'input', capacity: 1 });
  if (profile.role !== 'cylinder')
    ports.push({ id: 'air-out', channel: 'pneumatic', direction: 'output', capacity: AIR_FAN_OUT });
  return ports;
}
