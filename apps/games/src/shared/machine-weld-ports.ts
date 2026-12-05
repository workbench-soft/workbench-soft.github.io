import { PARTS, type Kind } from './machine.ts';
import { hasRopeLoad } from './machine-cable-ports.ts';

export type WeldPort = Readonly<{
  id: 'weld-mount' | 'weld-load';
  channel: 'weld';
  direction: 'bidirectional';
  capacity: 1;
}>;

export function weldPorts(kind: Kind): WeldPort[] {
  if (PARTS[kind].weldMount) return [{ id: 'weld-mount', channel: 'weld', direction: 'bidirectional', capacity: 1 }];
  return hasRopeLoad(kind) ? [{ id: 'weld-load', channel: 'weld', direction: 'bidirectional', capacity: 1 }] : [];
}
