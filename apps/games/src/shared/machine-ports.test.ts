import { describe, expect, it } from 'vitest';
import { LIMIT, PARTS, type Kind, type Part } from './machine.ts';
import { hasSignalOutput, mechanicalChannel, partPorts, signalInputCapacity } from './machine-ports.ts';
import { wireDirection } from './machine-wires.ts';
import { transmissionType } from './machine-transmission-rules.ts';

const part = (kind: Kind, id = kind): Part => ({ kind, id, x: 0, y: 0, a: 0 });

describe('Kinetic implicit ports v1', () => {
  it('describes all existing signal and axle roles with stable local IDs', () => {
    for (const kind of Object.keys(PARTS) as Kind[]) {
      const spec = PARTS[kind];
      const ports = partPorts(kind);
      expect(new Set(ports.map((port) => port.id)).size).toBe(ports.length);
      expect(hasSignalOutput(kind)).toBe(!!spec.signal && spec.signal !== 'actuator');
      let capacity = LIMIT;
      if (!spec.signal || ['sensor', 'clock', 'manual', 'button'].includes(spec.signal)) capacity = 0;
      else if (
        spec.winch?.payout ||
        spec.releaseLatch ||
        spec.signal === 'register' ||
        spec.signal === 'not' ||
        spec.timerTicks !== undefined ||
        ['edge', 'pulse', 'toggle', 'counter', 'debounce'].includes(spec.signal)
      )
        capacity = 1;
      else if (['and', 'or', 'xor', 'nand', 'nor', 'setReset'].includes(spec.signal ?? '')) capacity = 2;
      expect(signalInputCapacity(kind)).toBe(capacity);
      expect(mechanicalChannel(kind)).toBe(kind === 'wheel' ? 'belt' : spec.transmission);
    }
  });

  it('exposes both electrical and mechanical ports on switched drives', () => {
    expect(partPorts('switchedGear')).toEqual([
      { id: 'signal-in', channel: 'wire', direction: 'input', capacity: LIMIT },
      { id: 'axle', channel: 'gear', direction: 'bidirectional' },
      { id: 'spring', channel: 'spring', direction: 'bidirectional', capacity: LIMIT },
    ]);
    expect(partPorts('ball')).toEqual([
      { id: 'rope-load', channel: 'rope', direction: 'load', capacity: LIMIT, offsetX: 0 },
      { id: 'weld-load', channel: 'weld', direction: 'bidirectional', capacity: 1 },
      { id: 'spring', channel: 'spring', direction: 'bidirectional', capacity: LIMIT },
    ]);
  });

  it('uses the shared roles for wire direction and transmission compatibility', () => {
    const sensor = part('sensor');
    const actuator = part('switchedGear');
    expect(wireDirection(actuator, sensor)).toEqual([sensor, actuator]);
    expect(wireDirection(sensor, part('sensor'))).toBeUndefined();
    expect(wireDirection(actuator, part('switchedFan'))).toBeUndefined();
    expect(transmissionType(actuator, part('gearSmall'))).toBe('gear');
    expect(transmissionType(actuator, part('pulleySmall'))).toBeUndefined();
    expect(transmissionType(part('wheel'), part('pulleySmall'))).toBe('belt');
  });
});
