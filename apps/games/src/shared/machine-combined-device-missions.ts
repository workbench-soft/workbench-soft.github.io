import { combinedDeviceCopy } from './machine-combined-device-copy.ts';
import type { EventPattern } from './machine-goal-evidence.ts';
import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';

const en = combinedDeviceCopy('en');

const beam = 'challenge-beam';
const timer = 'role-timer';
const belt = 'role-belt';
const gate = 'role-gate';
const marble = 'challenge-marble';
const ball = 'challenge-ball';
const bin = 'role-bin';

const signal = (sourceId: string, targetId: string): EventPattern => ({
  type: 'signal-high',
  sourceId,
  targetId,
  sourcePort: 'signal-out',
  targetPort: 'signal-in',
});
const contact = (sourceId: string, targetId: string): EventPattern => ({ type: 'contact', sourceId, targetId });

const loader = mission(
  en.loaderTitle,
  en.loaderDescription,
  en.loaderHint,
  [source(480, 95), part(beam, 'sensor', 480, 190)],
  [
    {
      id: ball,
      kind: 'deliver',
      x: 544,
      y: 316,
      evidence: { schemaVersion: 1, sequence: [signal(beam, timer), signal(timer, belt), contact(belt, ball)] },
    },
  ],
  { timer: 1, switchedBelt: 1 },
  [part('solution-timer', 'timer', 600, 190), part('solution-conveyor', 'switchedBelt', 480, 350)],
);
loader.level.evidenceRoles = [
  { id: timer, kind: 'timer' },
  { id: belt, kind: 'switchedBelt' },
];
loader.level.wires = 2;
loader.solutionWires = [
  [beam, 'solution-timer'],
  ['solution-timer', 'solution-conveyor'],
];

const sorter = mission(
  en.sorterTitle,
  en.sorterDescription,
  en.sorterHint,
  [part(marble, 'marble', 505, 185), part(ball, 'bowling', 480, 55)],
  [
    {
      id: marble,
      kind: 'deliver',
      x: 515,
      y: 421,
      maxSpeed: 30,
      tolerance: { x: 29, y: 18 },
      evidence: { schemaVersion: 1, sequence: [contact(gate, marble), contact(bin, marble)] },
    },
    {
      id: ball,
      kind: 'deliver',
      x: 480,
      y: 288,
      maxSpeed: 30,
      tolerance: { x: 18, y: 24 },
      evidence: { schemaVersion: 1, sequence: [contact(gate, ball)] },
    },
  ],
  { marbleSizer: 1, paddedBasket: 1 },
  [part('solution-gate', 'marbleSizer', 480, 300), part('solution-basket', 'paddedBasket', 515, 420)],
);
sorter.level.evidenceRoles = [
  { id: gate, kind: 'marbleSizer' },
  { id: bin, kind: 'paddedBasket' },
];

export const COMBINED_DEVICE_MISSIONS: readonly Authored[] = [loader, sorter];
