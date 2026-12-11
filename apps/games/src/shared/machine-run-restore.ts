import { matchesCheckpoint, MAX_RUN_TICKS, RUN_BUDGET_MS } from './machine-checkpoint.ts';
import { advanceRun, replayRun } from './machine-replay.ts';
import type { SavedRun } from './machine-run-checkpoint.ts';
import type { RoomRecord } from './machine-room-record.ts';
import { drainImpact } from './machine-impacts.ts';
import { prepareSpace } from './spatial/rapier-load.ts';
import { drainSoundImpacts } from './machine-sound-impacts.ts';

export async function restoreSavedRun(saved: SavedRun, record: RoomRecord) {
  const victory = saved.schemaVersion === 2 && saved.phase === 'victory';
  if (record.won !== victory) throw Error('Checkpoint result mismatch');
  const phase = saved.elapsedMs === RUN_BUDGET_MS || saved.tick === MAX_RUN_TICKS ? 'timeout' : 'paused';
  const legacy = { ...saved, schemaVersion: 1 as const, phase: phase as 'timeout' | 'paused' };
  if (!(await matchesCheckpoint(legacy, { ...record, won: false }))) throw Error('Incompatible checkpoint');
  const tick = saved.tick - (victory ? 1 : 0);
  if (saved.switchEvents?.some((event) => event.tick > tick)) throw Error('Inputs after final tick');
  await prepareSpace(record.design);
  const live = replayRun(record.design, record.level, tick, saved.switchEvents);
  if (victory && !advanceRun(live, record.design, record.level)) throw Error('Unverified winning tick');
  drainImpact(live);
  drainSoundImpacts(live);
  return live;
}
