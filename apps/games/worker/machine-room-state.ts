import { runSwitchEvents } from './machine-switch-journal.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import { roundView, type RoomRound } from '../src/shared/machine-room-round.ts';
import type { MachineSimulation } from './machine-simulation.ts';
import { CONCURRENT_PLACEMENT_CAPABILITY, EDIT_PROTOCOL } from '../src/shared/machine-edit-envelope.ts';
import { EDIT_CAPABILITIES, SPATIAL_TRANSLATE_CAPABILITY } from '../src/shared/machine-translate.ts';

const roomEditCapabilities = [...EDIT_CAPABILITIES, CONCURRENT_PLACEMENT_CAPABILITY];

export function roomState(
  record: RoomRecord,
  sim: MachineSimulation,
  count: number,
  roomCompleted = 0,
  round?: RoomRound,
) {
  const spatial = record.design.space === 'spatial';
  return {
    t: 'state',
    editProtocol: EDIT_PROTOCOL,
    editCapabilities: spatial ? [...roomEditCapabilities, SPATIAL_TRANSLATE_CAPABILITY] : roomEditCapabilities,
    design: record.design,
    live: sim.live,
    rev: record.rev,
    level: record.level,
    ...sim.outcome,
    won: record.won,
    recoveryNotice: sim.recoveryNotice,
    running: sim.running,
    runId: sim.clock.runId,
    switchRevision: runSwitchEvents(sim.live).length,
    phase: sim.won && !record.won ? 'paused' : sim.phase,
    count,
    roomCompleted,
    ...(round ? { round: roundView(round) } : {}),
  };
}
