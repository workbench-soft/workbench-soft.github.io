import type { ModeNoticeCode } from '../src/shared/machine-mode-command.ts';
import { evaluateChunk, evaluationJob } from '../src/shared/machine-mode-evaluate.ts';
import { recordAttempt, updateCompetitor } from '../src/shared/machine-mode-competition.ts';
import type { ModeContext } from './machine-mode-context.ts';
import { saveMode, type ModeRuntime } from './machine-mode-store.ts';
import { reconcileMode } from './machine-mode-reconcile.ts';
import { publishMode } from './machine-mode-publish.ts';
import { prepareSpace } from '../src/shared/spatial/rapier-load.ts';

// One server world simulates at a time per room; further attempts wait in a
// durable queue. Each chunk yields so the room keeps serving players.
export const EVALUATION_CHUNK_TICKS = 240;
const active = new WeakSet<ModeRuntime>();
const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export async function queueAttempt(
  ctx: ModeContext,
  runtime: ModeRuntime,
  actor: string,
): Promise<ModeNoticeCode | undefined> {
  const { state } = runtime;
  const competition = state.competition;
  if (state.mode !== 'competition' || state.phase !== 'playing' || !competition) return 'phase';
  const entry = competition.competitors.find((c) => c.participantId === actor);
  const world = runtime.worlds.get(actor);
  if (!entry || !world) return 'not-player';
  if (entry.status !== 'building') return entry.status === 'evaluating' ? 'queued' : 'phase';
  const pending = [...competition.pending, { participantId: actor, rev: world.rev, runId: crypto.randomUUID() }];
  const next = updateCompetitor({ ...competition, pending }, actor, (c) => ({ ...c, status: 'evaluating' }));
  await saveMode(runtime, ctx.storage, { ...state, competition: next });
  await publishMode(ctx);
  resumeAttempts(ctx, runtime);
}

// Called after load and on every message: restarts the queue after a room
// restart. A restarted evaluation begins again at tick 0 and is identical.
export function resumeAttempts(ctx: ModeContext, runtime: ModeRuntime) {
  if (active.has(runtime) || !runtime.state.competition?.pending.length) return;
  active.add(runtime);
  // A failure leaves the head queued; the next message retries it.
  void evaluateQueue(ctx, runtime)
    .catch((error: unknown) => console.error('KINETIC_COMPETITION_EVALUATION_FAILED', error))
    .finally(() => active.delete(runtime));
}

async function evaluateQueue(ctx: ModeContext, runtime: ModeRuntime) {
  const enqueue = ctx.enqueue ?? ((work: () => Promise<void>) => work());
  for (;;) {
    const head = runtime.state.competition?.pending[0];
    const world = head && runtime.worlds.get(head.participantId);
    if (!head || !world) return;
    // A spatial mission steps Rapier, which this room may not have loaded yet.
    await prepareSpace(world.design);
    const job = evaluationJob(world.design, ctx.session.record.level);
    const started = performance.now();
    let result = evaluateChunk(job, EVALUATION_CHUNK_TICKS);
    while (!result) {
      await pause();
      result = evaluateChunk(job, EVALUATION_CHUNK_TICKS);
    }
    console.info('KINETIC_COMPETITION_EVALUATION', { ticks: result.ticks, ms: performance.now() - started });
    const attempt = { runId: head.runId, rev: head.rev, ...result };
    await enqueue(async () => {
      const competition = runtime.state.competition;
      if (!competition || competition.pending[0]?.runId !== head.runId) return;
      const pending = competition.pending.slice(1);
      const next = updateCompetitor({ ...competition, pending }, head.participantId, (c) => recordAttempt(c, attempt));
      await saveMode(runtime, ctx.storage, { ...runtime.state, competition: next });
      if (!(await reconcileMode(ctx, runtime))) await publishMode(ctx);
    });
  }
}
