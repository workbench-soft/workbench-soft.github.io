import type { MachineRoomSession } from './machine-room-session.ts';
import { RUN_CAPABILITIES, RUN_PROTOCOL, type RunControlView } from '../src/shared/machine-run-control-command.ts';
import { TRANSPORT_PROTOCOL, TRANSPORT_CAPABILITIES } from '../src/shared/machine-transport-command.ts';
import { runSwitchEvents } from './machine-switch-journal.ts';

export const uncommittedVictory = (session: MachineRoomSession) => session.sim.won && !session.record.won;

export function runControlView(session: MachineRoomSession): RunControlView {
  const { sim, controls } = session;
  return {
    controlRev: controls.revision,
    runId: sim.clock.runId,
    tick: sim.clock.tick,
    speed: sim.clock.speed,
    elapsedMs: sim.clock.elapsedMs,
    phase: sim.won && !session.record.won ? 'paused' : sim.phase,
  };
}
export function runControlCapabilities(session: MachineRoomSession) {
  return {
    runProtocol: RUN_PROTOCOL,
    runCapabilities: session.controls.available ? RUN_CAPABILITIES : [],
    transportProtocol: TRANSPORT_PROTOCOL,
    transportCapabilities: session.controls.available ? TRANSPORT_CAPABILITIES : [],
    runControl: runControlView(session),
    inspectionProtocol: session.controls.available ? 1 : undefined,
  };
}
export function runControlState(session: MachineRoomSession) {
  if (uncommittedVictory(session)) return;
  return {
    t: 'run-state',
    rev: session.record.rev,
    runControl: runControlView(session),
    runId: session.sim.clock.runId,
    switchRevision: runSwitchEvents(session.sim.live).length,
    running: session.sim.running,
    phase: session.sim.phase,
    ...session.sim.outcome,
    won: session.record.won,
  };
}
