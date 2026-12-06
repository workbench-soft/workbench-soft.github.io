import assert from 'node:assert/strict';
import { newTutorial, observeTutorial } from '../src/kinetic/tutorial-model.ts';
import { tutorialSandbox } from '../src/kinetic/tutorial-sandbox.ts';
import type { TutorialObservation } from '../src/kinetic/tutorial-types.ts';

const room = 'p-' + 'a'.repeat(24);
const starter = tutorialSandbox(0).design.parts.slice(0, 2);
const observation: TutorialObservation = {
  room,
  connected: true,
  committed: true,
  level: -1,
  phase: 'running',
  placement: null,
  design: {
    parts: [
      ...Array.from({ length: 238 }, (_, index) => ({
        id: 'fixture-' + index,
        kind: 'crate' as const,
        x: index * 10,
        y: 0,
        a: 0,
      })),
      ...starter,
    ],
    links: [{ id: 'fixture-wire', from: 'tutorial-switch', to: 'tutorial-motor', type: 'wire', length: 0 }],
  },
  signals: new Set(),
};
const active = { ...newTutorial(room), index: 9, outcomes: Array<'done'>(9).fill('done') };
const closed = { ...active, active: false };
const samples = 80,
  batch = 1000,
  warmup = 10000;
const result = [active, closed].map((record) => {
  for (let index = 0; index < warmup; index++) observeTutorial(record, observation);
  const times = Array.from({ length: samples }, () => {
    const start = performance.now();
    for (let index = 0; index < batch; index++) assert.equal(observeTutorial(record, observation), record);
    return (performance.now() - start) / batch;
  }).toSorted((a, b) => a - b);
  return { state: record.active ? 'active unchanged debug task' : 'closed', medianMs: times[40], p95Ms: times[76] };
});
console.log(
  JSON.stringify(
    {
      runtime: process.version,
      platform: process.platform,
      arch: process.arch,
      parts: 240,
      samples,
      batch,
      warmup,
      results: result,
      scope:
        'Pure Node observer including identity assertion; excludes storage, DOM, network, GPU and physical devices.',
    },
    null,
    2,
  ),
);
