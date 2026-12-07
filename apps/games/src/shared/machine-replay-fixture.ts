import type { Blueprint } from './machine.ts';
import type { RunSwitchEvent } from './machine-run-switch-events.ts';
import { RunTimebase, TICK_DEMAND } from './machine-run-timebase.ts';
import { serializeControlledRun } from './machine-run-checkpoint.ts';
import { createReplayDocument } from './machine-replay-document.ts';

export const replayDesign: Blueprint = {
  parts: [
    { id: 'source', kind: 'manualSwitch', x: 100, y: 100, a: 0, switchOn: false },
    { id: 'delay', kind: 'adjustableTimer', x: 200, y: 100, a: 0, delayTicks: 6 },
    { id: 'ball', kind: 'ball', x: 400, y: 100, a: 0 },
    { id: 'floor', kind: 'beam', x: 400, y: 160, a: 0 },
  ],
  links: [{ id: 'wire', from: 'source', to: 'delay', type: 'wire', length: 100 }],
};
export const replayFinish: Blueprint = {
  parts: [{ id: 'challenge-ball', kind: 'ball', x: 650, y: 400, a: 0 }],
  links: [],
};
export async function replayFixture(
  tick = 16,
  events: readonly RunSwitchEvent[] = [],
  design = replayDesign,
  level = -1,
  won = false,
) {
  const record = { schemaVersion: 1 as const, design, level, rev: 7, won };
  const clock = new RunTimebase();
  clock.restore('aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa', tick, 0, {
    speed: 1,
    elapsedUs: 0,
    demandUnits: tick * TICK_DEMAND,
  });
  const checkpoint = await serializeControlledRun(record, clock, 3, events);
  if (!checkpoint) throw Error('Missing replay fixture checkpoint');
  return createReplayDocument(record, checkpoint);
}
