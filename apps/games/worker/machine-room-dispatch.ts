import type { Command } from '../src/shared/machine-commands.ts';
import type { RunCommand } from '../src/shared/machine-run-control-command.ts';
import { parseModeCommand } from '../src/shared/machine-mode-command.ts';
import type { MachinePeers } from './machine-peers.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import type { RunHooks } from './machine-run-hooks.ts';
import type { MachineInspection } from './machine-inspection-session.ts';
import type { RoomQueue } from './machine-room-queue.ts';
import { isResumeMessage } from '../src/shared/machine-resume.ts';
import { resumeInMode } from './machine-mode-resume.ts';
import { roomCommand } from './machine-room-command.ts';
import { sendRoomSnapshot } from './machine-room-snapshot.ts';
import { runtimeOf, type ModeContext } from './machine-mode-context.ts';
import { ownWorldSnapshot, publishMode } from './machine-mode-publish.ts';
import { handleRoundCommand, ROUND_COMMANDS } from './machine-mode-round-handler.ts';
import { handlePlayCommand } from './machine-mode-play-handler.ts';
import { gateRoomCommand } from './machine-mode-gate.ts';
import { leaveWorlds, reconcileMode } from './machine-mode-reconcile.ts';
import { resumeAttempts } from './machine-mode-attempts.ts';

export type RoomModes = ModeContext & {
  peers: MachinePeers;
  inspection: MachineInspection;
  sendState: (target?: WebSocket) => void;
};

export function roomModes(
  session: MachineRoomSession,
  peers: MachinePeers,
  storage: RoomStorage,
  queue: RoomQueue,
  inspection: MachineInspection,
): RoomModes {
  const modes: RoomModes = {
    session,
    peers,
    storage,
    inspection,
    enqueue: (work) => queue.run(work),
    sendState: (target) => publishRoomState(modes, target),
  };
  return modes;
}

// A targeted snapshot (a new connection or a rejection) also carries the mode
// view, so viewers see roles, turns and results without sending anything.
export function publishRoomState(modes: RoomModes, target?: WebSocket) {
  // A returning competitor already saw a higher world revision: the shared snapshot would read as
  // stale and make the editor reconnect again and again.
  const own = target && ownWorldSnapshot(modes, target);
  if (own) modes.peers.send(own, target);
  else sendRoomSnapshot(modes.session, modes.peers, target);
  modes.inspection.capture(modes.session, modes.peers, true, target);
  if (target) void publishMode(modes, target).catch(() => {});
}

// The room's mode extension point. Inspection, resume, then mode commands, then the
// mode gate, then the N01–N05 command pipeline, then turn reconciliation.
export async function dispatchRoomMessage(modes: RoomModes, ws: WebSocket, msg: Command | RunCommand, hooks: RunHooks) {
  const { session, peers, inspection } = modes;
  if (await inspection.handle(session, peers, ws, msg)) return;
  const runtime = await runtimeOf(modes);
  // A saved result can outlive an interrupted return to the shared room.
  // Repair that revision before a rematch can discard the old world metadata.
  await leaveWorlds(modes, runtime);
  resumeAttempts(modes, runtime);
  if (isResumeMessage(msg)) return resumeInMode(modes, runtime, ws, msg, modes.sendState);
  const mode = parseModeCommand(msg);
  if (mode) {
    if (ROUND_COMMANDS.has(mode.t)) await handleRoundCommand(modes, runtime, ws, mode);
    else await handlePlayCommand(modes, runtime, ws, mode);
    return;
  }
  if (await gateRoomCommand(modes, runtime, ws, msg as unknown as Record<string, unknown>)) return;
  await roomCommand(session, peers, ws, msg, hooks, modes.sendState);
  if (runtime.state.mode !== 'free') await reconcileMode(modes, runtime);
}
