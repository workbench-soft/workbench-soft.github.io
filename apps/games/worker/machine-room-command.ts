import type { Command } from '../src/shared/machine-commands.ts';
import { EDIT_COMMAND, parseEditEnvelope } from '../src/shared/machine-edit-envelope.ts';
import { RUN_COMMAND, type RunCommand } from '../src/shared/machine-run-control-command.ts';
import { parseRunCommand } from '../src/shared/machine-run-control-envelope.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { MachinePeers } from './machine-peers.ts';
import type { RunHooks } from './machine-run-hooks.ts';
import { TRANSPORT_COMMAND, parseTransportCommand } from '../src/shared/machine-transport-command.ts';
import { replaceRoom } from './machine-room-replacement.ts';
import { runControlState } from './machine-run-control-view.ts';
import { gateRoomCommand } from './machine-room-gate.ts';
import { isResumeMessage } from '../src/shared/machine-resume.ts';
import { resumeRoom } from './machine-room-resume.ts';
import { snapshotCommand } from './machine-room-snapshot-command.ts';

export async function roomCommand(
  session: MachineRoomSession,
  peers: MachinePeers,
  ws: WebSocket,
  msg: Command | RunCommand,
  hooks: RunHooks,
  sendState: (target?: WebSocket) => void,
) {
  if (isResumeMessage(msg)) return resumeRoom(session, peers, ws, msg, sendState);
  if (await snapshotCommand(session, peers, ws, msg, sendState)) return;
  if (await gateRoomCommand(session, peers, ws, msg, sendState)) return;
  const actor = peers.actorId(ws);
  if (msg.t === TRANSPORT_COMMAND) {
    const command = parseTransportCommand(msg);
    if (!command) return;
    const before = session.controls.revision;
    peers.send(await replaceRoom(session, command, actor, undefined, hooks), ws);
    sendState(session.controls.revision === before ? ws : undefined);
    return;
  }
  if (msg.t === RUN_COMMAND) {
    const command = parseRunCommand(msg);
    if (!command) return;
    const before = session.controls.revision;
    const revision = session.record.rev;
    const result = await session.runCommand(command, actor, hooks);
    peers.send(result, ws);
    const changed = session.controls.revision !== before;
    if (session.record.rev !== revision) sendState();
    else {
      const state = runControlState(session);
      if (state) peers.send(state, changed ? undefined : ws);
    }
    if (changed && !session.sim.running) session.sim.publish(hooks);
    return;
  }
  if (msg.t === EDIT_COMMAND) {
    const envelope = parseEditEnvelope(msg);
    if (!envelope) {
      peers.send({ t: 'notice', message: 'Invalid versioned edit command.' }, ws);
      return;
    }
    const before = session.record.rev;
    peers.send(await session.versionedEdit(envelope, actor), ws);
    sendState(session.record.rev === before ? ws : undefined);
    return;
  }
  if (
    (await session.transport(msg as Command, hooks, actor)) ||
    (await session.edit(msg as Command, undefined, actor))
  ) {
    sendState();
    return;
  }
  peers.send({ t: 'notice', message: 'Edit rejected: another player changed the part, or a limit was reached.' }, ws);
  sendState(ws);
}
