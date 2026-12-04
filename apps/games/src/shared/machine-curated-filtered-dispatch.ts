import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, high, notes } from './machine-curated-circuit-tools.ts';

export const FILTERED_DISPATCH = circuit({
  title: 'Remember a verified dispatch',
  description:
    'Require six continuous sensor samples before remembering a dispatch request. The conveyor must still carry the crate after the trigger has passed.',
  metadata: notes(
    9,
    'Inventor',
    7,
    ['momentary-sensor', 'debounce', 'memory', 'conveyor'],
    'A physical trigger must be stable long enough to qualify and then survive its own disappearance as stored permission.',
    [
      'Filtering rejects brief contacts, but memory is needed to keep a later delivery powered.',
      'Debounce before remembering the request, then send the stored output to the conveyor.',
      'Wire sensor → Debounce → Toggle latch → conveyor at (455, 301). The crate lands on the belt after the trigger has left.',
    ],
  ),
  locked: [
    fixed('trigger', 'ball', 180, 70),
    fixed('sensor', 'contactSensor', 180, 135),
    fixed('crate', 'crate', 385, 125),
  ],
  stages: [
    stage('smooth', 'debounce', 280, 70),
    stage('memory', 'toggleLatch', 420, 70),
    stage('belt', 'switchedBelt', 455, 301),
  ],
  connections: [
    ['sensor', 'smooth'],
    ['smooth', 'memory'],
    ['memory', 'belt'],
  ],
  goals: [
    {
      id: 'crate',
      kind: 'deliver',
      x: 535,
      y: 265,
      viaIds: ['memory', 'belt'],
      evidence: {
        schemaVersion: 1,
        sequence: [high('sensor', 'smooth', undefined, 6), { ...high('smooth', 'memory'), minDelay: 5, maxDelay: 5 }],
      },
    },
  ],
});
