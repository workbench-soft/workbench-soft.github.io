import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import type { MachineSimulation } from './machine-simulation.ts';

export function roomState(record: RoomRecord, sim: MachineSimulation, count: number) {
  return {
    t: 'state',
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
