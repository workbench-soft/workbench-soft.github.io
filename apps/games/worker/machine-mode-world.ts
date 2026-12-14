import { applyEdit, type Command } from '../src/shared/machine-commands.ts';
import { EDIT_COMMAND, editFingerprint, parseEditEnvelope, type EditReject } from '../src/shared/machine-edit-envelope.ts';
import { isHistoryType } from '../src/shared/machine-history-command.ts';
import { updateCompetitor } from '../src/shared/machine-mode-competition.ts';
import type { ModeContext } from './machine-mode-context.ts';
import { socketsOf } from './machine-mode-context.ts';
import { saveMode, type ModeRuntime, type ModeWorld } from './machine-mode-store.ts';
import { modeNotice, worldSnapshot } from './machine-mode-publish.ts';

import { appendWorldReceipt } from './machine-mode-world-receipts.ts';

function reject(
  ctx: ModeContext,
  ws: WebSocket,
  commandId: string | undefined,
  rev: number,
  code: string,
  reason: EditReject['reason'] = 'invalid',
) {
  if (commandId) ctx.peers.send({ t: 'edit-reject', commandId, rev, reason }, ws);
  modeNotice(ctx, ws, code);
}

export function sendWorld(ctx: ModeContext, runtime: ModeRuntime, participantId: string, world: ModeWorld) {
  const snapshot = worldSnapshot(ctx, runtime, world);
  for (const ws of socketsOf(ctx, participantId)) ctx.peers.send(snapshot, ws);
}

// A competitor's edit changes only their own server-held world, through the
// same pure game rules (locks, inventory, budget) as the shared room. A
// replayed command id is acknowledged once and never applied twice.
export async function worldEdit(
  ctx: ModeContext,
  runtime: ModeRuntime,
  ws: WebSocket,
  actor: string,
  msg: Command | Record<string, unknown>,
) {
  const envelope = msg.t === EDIT_COMMAND ? parseEditEnvelope(msg) : undefined;
  if (msg.t === EDIT_COMMAND && !envelope) return modeNotice(ctx, ws, 'invalid');
  const edit = (envelope?.edit ?? msg) as Command;
  const commandId = envelope?.commandId;
  const world = runtime.worlds.get(actor);
  const competition = runtime.state.competition;
  const entry = competition?.competitors.find((c) => c.participantId === actor);
  if (!world || !competition || !entry) return reject(ctx, ws, commandId, 0, 'not-player');
  const fingerprint = envelope && (await editFingerprint(envelope));
  if (envelope) {
    const prior = world.receipts?.find((receipt) => receipt.commandId === envelope.commandId);
    if (prior && prior.fingerprint === fingerprint) {
      ctx.peers.send({ t: 'edit-ack', commandId, rev: prior.rev }, ws);
      sendWorld(ctx, runtime, actor, world);
      return;
    }
    if (prior || world.commands?.includes(envelope.commandId) || envelope.expectedRev !== world.rev) {
      ctx.peers.send({ t: 'edit-reject', commandId, rev: world.rev, reason: prior ? 'id-reused' : 'conflict' }, ws);
      sendWorld(ctx, runtime, actor, world);
      return;
    }
  }
  if (isHistoryType(edit.t)) return reject(ctx, ws, commandId, world.rev, 'history-blocked');
  if (entry.status !== 'building') return reject(ctx, ws, commandId, world.rev, 'queued');
  const design = structuredClone(world.design);
  if (!applyEdit(design, ctx.session.record.level, edit)) {
    if (commandId) ctx.peers.send({ t: 'edit-reject', commandId, rev: world.rev, reason: 'conflict' }, ws);
    sendWorld(ctx, runtime, actor, world);
    return;
  }
  const rev = world.rev + 1;
  const journal =
    commandId && fingerprint
      ? appendWorldReceipt(world.commands, world.receipts, { commandId, fingerprint, rev })
      : { commands: world.commands, receipts: world.receipts };
  const next: ModeWorld = { design, rev, ...journal };
  const state = {
    ...runtime.state,
    competition: updateCompetitor(competition, actor, (c) => ({ ...c, worldRev: next.rev })),
  };
  await saveMode(runtime, ctx.storage, state, { [actor]: next });
  if (commandId) ctx.peers.send({ t: 'edit-ack', commandId, rev: next.rev }, ws);
  sendWorld(ctx, runtime, actor, next);
}
