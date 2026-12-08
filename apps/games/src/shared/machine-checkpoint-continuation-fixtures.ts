import type { Blueprint } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { part } from './machine-puzzle-builder.ts';
import { levelBlueprint } from './machine-levels.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import type { RunSwitchEvent } from './machine-run-switch-events.ts';

// Browser-typed code has no node:assert; a fixture that breaks must still fail loudly.
function ensure(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message);
}

function connect(design: Blueprint, level: number, from: string, to: string) {
  ensure(
    applyEdit(design, level, { t: 'link', from, to }, () => from + '-' + to),
    'Fixture connection must be accepted: ' + from + ' to ' + to,
  );
}

export const mechanismEvents: RunSwitchEvent[] = [
  { tick: 0, partId: 'switch', on: true },
  { tick: 120, partId: 'switch', on: false },
  { tick: 180, partId: 'switch', on: true },
  { tick: 240, partId: 'switch', on: false },
];

export function mechanismFixture(): Blueprint {
  const design: Blueprint = {
    parts: [
      part('switch', 'manualSwitch', 100, 100),
      part('timer', 'timerSecond', 280, 100),
      part('driver', 'switchedGear', 500, 100),
      part('load', 'gearSmall', 556, 100),
      part('anchor', 'softSpring', 800, 100),
      part('weight', 'weight', 800, 220),
      part('ball', 'ball', 150, 250),
      part('floor', 'beam', 150, 450),
    ],
    links: [],
  };
  connect(design, -1, 'switch', 'timer');
  connect(design, -1, 'timer', 'driver');
  connect(design, -1, 'driver', 'load');
  connect(design, -1, 'anchor', 'weight');
  ensure(mechanicalRunIssue(design, -1) === undefined, 'Valid sandbox mechanism fixture');
  return design;
}

export function timedMissionFixture(): Blueprint {
  const level = -62; // Authored mission: Two seconds delay.
  const design = levelBlueprint(level);
  const timer = part('stage', 'timerLong', 300, 100);
  ensure(applyEdit(design, level, { t: 'put', part: timer }), 'Mission inventory accepts its timer');
  connect(design, level, 'challenge-source', timer.id);
  connect(design, level, timer.id, 'challenge-wheel');
  ensure(mechanicalRunIssue(design, level) === undefined, 'Valid timed mission fixture');
  return design;
}
