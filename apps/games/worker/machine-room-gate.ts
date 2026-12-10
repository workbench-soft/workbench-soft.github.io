import { EDIT_COMMAND, parseEditEnvelope } from '../src/shared/machine-edit-envelope.ts';
import { RUN_COMMAND } from '../src/shared/machine-run-control-command.ts';
import { parseRunCommand } from '../src/shared/machine-run-control-envelope.ts';
import { TRANSPORT_COMMAND, parseTransportCommand } from '../src/shared/machine-transport-command.ts';
import { authorizeAction, type ModeAction, type ModeDenial } from '../src/shared/machine-mode-rules.ts';
import { POLICY_COMMAND, parsePolicyCommand } from '../src/shared/machine-room-policy.ts';
import type { RoomRole } from '../src/shared/machine-participant.ts';
import type { Peer } from './machine-peer-access.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { MachinePeers } from './machine-peers.ts';

type Message = { t?: unknown; roundId?: unknown; commandId?: unknown };
const legacyTransport = new Set(['play', 'pause', 'reset', 'level', 'run-switch']);

/** Public rooms admit anonymous sockets as editors; private rooms always carry a member. */
export const socketRole = (ws: WebSocket): RoomRole =>
  (ws.deserializeAttachment() as Peer | null)?.member?.role ?? 'editor';

function action(msg: Message): ModeAction | undefined {
  if (msg.t === EDIT_COMMAND) {
    const envelope = parseEditEnvelope(msg);
    return envelope && { kind: 'edit', op: envelope.edit.t };
  }
  if (msg.t === RUN_COMMAND) {
    const command = parseRunCommand(msg);
    return command && { kind: 'run', op: command.op.t };
  }
  if (msg.t === TRANSPORT_COMMAND) {
    const command = parseTransportCommand(msg);
    return command && { kind: 'transport', op: command.op.t };
  }
  if (typeof msg.t !== 'string') return;
  if (legacyTransport.has(msg.t))
    return { kind: 'transport', op: msg.t === 'run-switch' ? 'switch' : (msg.t as 'play') };
  return { kind: 'edit', op: msg.t };
}

function denial(session: MachineRoomSession, msg: Message, detail: ModeDenial) {
  const { commandId } = msg;
  const rev = session.record.rev;
  if (msg.t === EDIT_COMMAND) return { t: 'edit-reject', commandId, rev, reason: 'invalid', detail };
  if (msg.t === RUN_COMMAND || msg.t === TRANSPORT_COMMAND)
    return { t: 'run-reject', commandId, rev, controlRev: session.controls.revision, reason: 'invalid', detail };
  return { t: 'policy-denied', detail };
}

/**
 * Runs before any mutation. Returns true when the message was handled here:
 * either a policy command or a denied mutation. Denials keep the known reject
 * reason `invalid`, so clients built before this gate still settle them.
 */
export async function gateRoomCommand(
  session: MachineRoomSession,
  peers: MachinePeers,
  ws: WebSocket,
  msg: Message,
  sendState: (target?: WebSocket) => void,
): Promise<boolean> {
  const role = socketRole(ws);
  if (msg.t === POLICY_COMMAND) {
    const command = parsePolicyCommand(msg);
    if (!command) return true;
    const before = session.policy.current.rev;
    peers.send(await session.policy.apply(session.storage, command, role), ws);
    sendState(session.policy.current.rev === before ? ws : undefined);
    return true;
  }
  const requested = action(msg);
  if (!requested) return false;
  const roundId = typeof msg.roundId === 'string' ? msg.roundId : msg.roundId === undefined ? undefined : '';
  const ctx = { actorId: peers.actorId(ws), role, policy: session.policy.current, roundId };
  const denied = authorizeAction(ctx, requested);
  if (!denied) return false;
  peers.send(denial(session, msg, denied), ws);
  return true;
}
