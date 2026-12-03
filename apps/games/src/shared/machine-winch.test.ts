import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Kind } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { cableTension } from './machine-winch-physics.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';

function fixture(winch: Kind, load: Kind): Blueprint {
  const design: Blueprint = {
    parts: [part('winch', winch, 480, 100), part('load', load, 480, 340)],
    links: [],
  };
  expect(applyEdit(design, -1, { t: 'link', from: 'load', to: 'winch' }, () => 'rope')).toBe(true);
  expect(mechanicalRunIssue(design, -1)).toBeUndefined();
  return design;
}

function run(design: Blueprint, ticks = 420) {
  const live = bodies(design);
  for (let i = 0; i < ticks; i++) step(live, design.links);
  return live;
}

describe('W03 force-limited cable winches', () => {
  it('never pushes a slack rope or exceeds the motor rating', () => {
    expect(cableTension(-1, 100, 45)).toBe(0);
    expect(cableTension(0.1, -10, 45)).toBe(0);
    expect(cableTension(0.2, 0, 45)).toBeCloseTo(20);
    expect(cableTension(10, 10, 45)).toBe(45);
  });

  it('lifts a light payload and deterministically resets', () => {
    const design = fixture('lightWinch', 'ball');
    const live = run(design);
    expect(live[1].x).toBeCloseTo(480);
    expect(live[1].y).toBeGreaterThan(150);
    expect(live[1].y).toBeLessThan(180);
    expect(run(design)).toEqual(live);
    expect(design.links[0].length).toBe(240);
  });

  it('stalls under an overload while the stronger winch raises the same weight', () => {
    const weak = run(fixture('lightWinch', 'weight'));
    const strong = run(fixture('heavyWinch', 'weight'));
    expect(weak[1].y).toBeGreaterThan(330);
    expect(strong[1].y).toBeLessThan(220);
    expect(strong[1].y).toBeGreaterThan(150);
  });
});
