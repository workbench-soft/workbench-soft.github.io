import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import type { MachineSimulation } from './machine-simulation.ts';
import { EDIT_PROTOCOL } from '../src/shared/machine-edit-envelope.ts';

export function roomState(record: RoomRecord, sim: MachineSimulation, count: number) {
  return {
    t: 'state',
    editProtocol: EDIT_PROTOCOL,
    design: record.design,
    live: sim.live,
    rev: record.rev,
    level: record.level,
    ...sim.outcome,
    running: sim.running,
    phase: sim.phase,
    count,
  };
}
