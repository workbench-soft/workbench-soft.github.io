import { bodies } from '../src/shared/machine.ts';
import { completedGoals } from '../src/shared/machine-objectives.ts';
import { EDIT_PROTOCOL } from '../src/shared/machine-edit-envelope.ts';
import { EDIT_CAPABILITIES } from '../src/shared/machine-translate.ts';
import { canSeeWorld } from '../src/shared/machine-mode-competition.ts';
import { nowOf, runtimeOf, type ModeContext } from './machine-mode-context.ts';
import { runControlView } from './machine-run-control-view.ts';
import { loadedRuntime, type ModeRuntime, type ModeWorld } from './machine-mode-store.ts';

export const MODE_PROTOCOL = 1;

// Rival blueprints travel only after the round or by the owner's share.
function visibleWorlds(runtime: ModeRuntime, viewer: string | undefined) {
  const { state } = runtime;
  const competition = state.competition;
  if (!competition) return undefined;
  const over = state.phase === 'finished';
  const worlds: Record<string, ModeWorld['design']> = {};
  // Memory still holds worlds of earlier rounds' competitors; only this round's count.
  for (const { participantId: id } of competition.competitors) {
    const world = runtime.worlds.get(id);
    if (world && id !== viewer && canSeeWorld(competition, viewer, id, over)) worlds[id] = world.design;
  }
  return Object.keys(worlds).length ? worlds : undefined;
}

// A competitor's own world appears to their editor as an ordinary edit-phase
// room snapshot with a higher revision; run controls stay unavailable there.
export function worldSnapshot(ctx: ModeContext, runtime: ModeRuntime, world: ModeWorld) {
  const live = bodies(world.design);
  return {
    t: 'state',
    editProtocol: EDIT_PROTOCOL,
    editCapabilities: [...EDIT_CAPABILITIES],
    design: world.design,
    live,
    rev: world.rev,
    level: ctx.session.record.level,
    won: false,
    progress: completedGoals(live),
    signals: [],
    running: false,
    switchRevision: 0,
    phase: 'edit',
    count: ctx.peers.sockets().length,
    roomCompleted: ctx.session.campaign.count,
    runProtocol: 1,
    runCapabilities: [],
    // Without a run view the editor drops the whole snapshot.
    runControl: runControlView(ctx.session),
    transportProtocol: 1,
    transportCapabilities: [],
    modeWorld: runtime.state.roundId,
  };
}

/** The world a competitor builds in during a round, in place of the locked shared design. */
export function ownWorldSnapshot(ctx: ModeContext, ws: WebSocket) {
  const runtime = loadedRuntime(ctx.session);
  const viewer = ctx.peers.actorId(ws);
  if (!viewer || runtime?.state.mode !== 'competition' || runtime.state.phase !== 'playing') return;
  if (!runtime.state.competition?.competitors.some((c) => c.participantId === viewer)) return;
  const world = runtime.worlds.get(viewer);
  return world && worldSnapshot(ctx, runtime, world);
}

export async function publishMode(ctx: ModeContext, target?: WebSocket) {
  const runtime = await runtimeOf(ctx);
  const now = nowOf(ctx);
  for (const ws of target ? [target] : ctx.peers.sockets()) {
    const viewer = ctx.peers.actorId(ws);
    const worlds = visibleWorlds(runtime, viewer);
    ctx.peers.send({ t: 'mode', v: MODE_PROTOCOL, now, you: viewer, state: runtime.state, worlds }, ws);
    const own = ownWorldSnapshot(ctx, ws);
    if (own) ctx.peers.send(own, ws);
  }
}

export function modeNotice(ctx: ModeContext, ws: WebSocket, code: string) {
  ctx.peers.send({ t: 'mode-notice', code }, ws);
}
