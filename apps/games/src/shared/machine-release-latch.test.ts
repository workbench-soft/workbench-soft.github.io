import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { part } from './machine-puzzle-builder.ts';
import { step } from './machine-physics.ts';
import { signalInputCapacity, hasSignalOutput } from './machine-ports.ts';

function setup() {
  const design: Blueprint = {
    parts: [
      part('gate', 'releaseLatch', 480, 250),
      part('load', 'weight', 520, 100),
      part('release', 'manualSwitch', 150, 100),
    ],
    links: [],
  };
  expect(applyEdit(design, -1, { t: 'link', from: 'release', to: 'gate' }, () => 'wire')).toBe(true);
  return design;
}

describe('W03 physical gravity release latch', () => {
  it('holds under load, releases once and rearms only in a fresh simulation', () => {
    const design = setup();
    const live = bodies(design);
    const advance = (ticks: number) => {
      for (let i = 0; i < ticks; i++) step(live, design.links);
    };
    advance(120);
    expect(Math.abs(live[0].a)).toBeLessThan(0.05);
    expect(live[1].y).toBeLessThan(250);
    live[2].switchOn = true;
    advance(1);
    live[2].switchOn = false;
    advance(180);
    expect(live[0].a).toBeGreaterThan(0.8);
    expect(live[1].y).toBeGreaterThan(300);
    const reset = bodies(design);
    for (let i = 0; i < 120; i++) step(reset, design.links);
    expect(Math.abs(reset[0].a)).toBeLessThan(0.05);
    expect(reset[1].y).toBeLessThan(250);
  });

  it('admits one release input but is not a signal source', () => {
    expect(signalInputCapacity('releaseLatch')).toBe(1);
    expect(hasSignalOutput('releaseLatch')).toBe(false);
  });
});
