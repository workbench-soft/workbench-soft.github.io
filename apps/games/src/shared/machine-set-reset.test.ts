import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { circuitRunIssue } from './machine-circuit-validation.ts';
import { activeSignals } from './machine-signals.ts';
import { step } from './machine-physics.ts';
import { replayRun } from './machine-replay.ts';
import { applySwitchEvent, type RunSwitchEvent } from './machine-run-switch-events.ts';
import { physicsEventTrace } from './machine-physics-events.ts';
import { resolveBlueprintPorts } from './machine-link-ports.ts';

function circuit(): Blueprint {
  const design: Blueprint = {
    parts: [
      part('set-switch', 'manualSwitch', 100, 100),
      part('reset-switch', 'manualSwitch', 100, 200),
      part('latch', 'setResetLatch', 300, 100),
      part('motor', 'switchedWheel', 500, 100),
    ],
    links: [],
  };
  const connect = (from: string, to: string, targetPort?: 'set' | 'reset') =>
    expect(applyEdit(design, -1, { t: 'link', from, to, targetPort }, () => from + '-' + to)).toBe(true);
  connect('reset-switch', 'latch', 'reset');
  connect('set-switch', 'latch', 'set');
  connect('latch', 'motor');
  return design;
}

const events: RunSwitchEvent[] = [
  { tick: 0, partId: 'set-switch', on: true },
  { tick: 2, partId: 'set-switch', on: false },
  { tick: 4, partId: 'set-switch', on: true },
  { tick: 4, partId: 'reset-switch', on: true },
  { tick: 6, partId: 'set-switch', on: false },
  { tick: 6, partId: 'reset-switch', on: false },
];

describe('Named SET/RESET latch', () => {
  it('holds, resets with simultaneous high and restores exact state', () => {
    const design = circuit();
    expect(circuitRunIssue(design, -1)).toBeUndefined();
    const live = bodies(design);
    for (let tick = 0; tick < 8; tick++) {
      for (const event of events.filter((item) => item.tick === tick)) {
        if (!applySwitchEvent(live, event)) throw Error('Invalid test switch');
      }
      step(live, design.links);
      expect(activeSignals(live).includes('latch')).toBe(tick < 4);
      expect(activeSignals(live).includes('motor')).toBe(tick < 4);
    }
    expect(replayRun(design, -1, 8, events)).toEqual(live);
    expect(physicsEventTrace(live).events).toContainEqual({
      type: 'signal-high',
      sourceId: 'reset-switch',
      targetId: 'latch',
      sourcePort: 'signal-out',
      targetPort: 'reset',
      tick: 5,
    });
  });

  it('rejects duplicate or missing named roles and fails low with a disconnected input', () => {
    const design = circuit();
    expect(resolveBlueprintPorts(design).unresolved).toEqual([]);
    design.links[0].targetPort = 'set';
    expect(circuitRunIssue(design, -1)).toContain('SET/RESET');
    delete design.links[0].targetPort;
    expect(circuitRunIssue(design, -1)).toContain('SET/RESET');
    design.links.shift();
    const live = replayRun(design, -1, 2, [events[0]]);
    expect(activeSignals(live)).not.toContain('latch');
  });

});
