import { applyEdit, type Command } from '../src/shared/machine-commands.ts';
import { EDIT_COMMAND, parseEditEnvelope } from '../src/shared/machine-edit-envelope.ts';
import { isHistoryType } from '../src/shared/machine-history-command.ts';
import { SNAPSHOT_COMMAND } from '../src/shared/machine-room-records.ts';
import { RUN_COMMAND } from '../src/shared/machine-run-control-command.ts';
import { parseTransportCommand, TRANSPORT_COMMAND } from '../src/shared/machine-transport-command.ts';
import { changeSpecialties } from '../src/shared/machine-mode-registry.ts';
import { authorizeAction, type ModeAction } from '../src/shared/machine-mode-policy.ts';
import { nowOf, playerId, type ModeContext } from './machine-mode-context.ts';
import type { ModeRuntime } from './machine-mode-store.ts';
import { modeNotice } from './machine-mode-publish.ts';
import { reconciled } from './machine-mode-reconcile.ts';
import { worldEdit } from './machine-mode-world.ts';

const RUN_TYPES = new Set([RUN_COMMAND, TRANSPORT_COMMAND, 'play', 'pause', 'reset', 'run-switch', 'level']);
type Message = Record<string, unknown>;

// Dry-run the edit on a copy so N06 permissions follow the actual blueprint
// difference: kind and link type through the shared registry.
function classify(ctx: ModeContext, msg: Message): ModeAction {
  // A level change or a snapshot restore replaces the blueprint and may switch the mission.
  if (msg.t === 'level' || parseTransportCommand(msg)?.op.t === 'level') return { kind: 'mission' };
  if (msg.t === SNAPSHOT_COMMAND && msg.op === 'restore') return { kind: 'mission' };
  if (RUN_TYPES.has(msg.t as string)) return { kind: 'run' };
  const edit = (msg.t === EDIT_COMMAND ? parseEditEnvelope(msg)?.edit : msg) as Command | undefined;
  if (!edit || isHistoryType(edit.t)) return { kind: 'history' };
  const before = ctx.session.record.design;
  const after = structuredClone(before);
  applyEdit(after, ctx.session.record.level, edit, () => 'mode-dry-run');
  return { kind: 'design', needed: changeSpecialties(before, after) };
}

function reject(ctx: ModeContext, ws: WebSocket, msg: Message, code: string) {
  const commandId = typeof msg.commandId === 'string' ? msg.commandId : undefined;
  const rev = ctx.session.record.rev;
  if (commandId && msg.t === SNAPSHOT_COMMAND)
    ctx.peers.send({ t: 'room-snapshot-result', commandId, op: msg.op, ok: false, reason: 'forbidden' }, ws);
  else if (commandId && msg.t === EDIT_COMMAND)
    ctx.peers.send({ t: 'edit-reject', commandId, rev, reason: 'invalid', code }, ws);
  else if (commandId)
    ctx.peers.send(
      { t: 'run-reject', commandId, rev, controlRev: ctx.session.controls.revision, reason: 'unavailable' },
      ws,
    );
  modeNotice(ctx, ws, code);
}

// A lost answer makes the client replay the exact command. The command pipeline
// returns its stored receipt and changes nothing, even after the turn has passed.
function committed(ctx: ModeContext, actor: string, { commandId }: Message) {
  if (typeof commandId !== 'string') return false;
  const { receipts, controls } = ctx.session;
  return (
    receipts.some((entry) => entry.actorId === actor && entry.commandId === commandId) ||
    !!controls.match(actor, commandId)
  );
}

// Returns true when the mode consumed the command: rejected it, or applied it
// to a competitor's own world. Free cooperation never consumes anything.
export async function gateRoomCommand(ctx: ModeContext, runtime: ModeRuntime, ws: WebSocket, msg: Message) {
  const state = reconciled(ctx, runtime.state, nowOf(ctx));
  if (state.mode === 'free') return false;
  const actor = playerId(ctx, ws);
  const action = classify(ctx, msg);
  const competing = state.mode === 'competition' && state.phase === 'playing';
  if (
    competing &&
    actor &&
    action.kind !== 'run' &&
    action.kind !== 'mission' &&
    state.competition?.competitors.some((c) => c.participantId === actor)
  ) {
    await worldEdit(ctx, runtime, ws, actor, msg);
    return true;
  }
  const code = authorizeAction(state, actor, action, msg.turnId);
  if (!code || (actor && committed(ctx, actor, msg))) return false;
  reject(ctx, ws, msg, code);
  return true;
}
