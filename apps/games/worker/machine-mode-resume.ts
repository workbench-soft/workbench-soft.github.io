import { parseResumeRequest, RECEIPTS, RESUME_PROTOCOL } from '../src/shared/machine-resume.ts';
import { playerId, type ModeContext } from './machine-mode-context.ts';
import type { MachinePeers } from './machine-peers.ts';
import type { ModeRuntime, ModeWorld } from './machine-mode-store.ts';
import { sendWorld } from './machine-mode-world.ts';
import { WORLD_RECEIPT_LIMIT } from './machine-mode-world-receipts.ts';
import { resumeRoom } from './machine-room-resume.ts';

/** Before this revision a full world journal may have dropped a committed command. */
function worldHorizon({ receipts = [] }: ModeWorld) {
  return receipts.length < WORLD_RECEIPT_LIMIT ? 0 : receipts[0].rev - 1;
}

/**
 * Answers `resume` in every mode before the mode gate: it only reads, so whose
 * turn it is, a missing role or a viewer seat must not hide a committed edit.
 * A competitor's edits live in their own world, so its journal answers for them.
 */
export function resumeInMode(
  ctx: ModeContext & { peers: MachinePeers },
  runtime: ModeRuntime,
  ws: WebSocket,
  msg: unknown,
  sendState: (target?: WebSocket) => void,
) {
  const actor = playerId(ctx, ws);
  const { mode, phase } = runtime.state;
  const world = actor && mode === 'competition' && phase === 'playing' ? runtime.worlds.get(actor) : undefined;
  if (!actor || !world) return resumeRoom(ctx.session, ctx.peers, ws, msg, sendState);
  const request = parseResumeRequest(msg);
  if (!request) return;
  const receipts = request.pending.map((commandId) => {
    const rev = world.receipts?.find((entry) => entry.commandId === commandId)?.rev;
    return rev === undefined ? { commandId, status: 'unknown' } : { commandId, rev, status: 'committed' };
  });
  ctx.peers.send({ t: RECEIPTS, v: RESUME_PROTOCOL, rev: world.rev, receipts, horizonRev: worldHorizon(world) }, ws);
  if (request.snapshot) sendWorld(ctx, runtime, actor, world);
}
