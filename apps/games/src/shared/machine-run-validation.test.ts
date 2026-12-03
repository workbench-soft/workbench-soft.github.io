import { describe, expect, it } from 'vitest';
import { type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';

function link(design: Blueprint, from: string, to: string, id: string) {
  expect(applyEdit(design, -1, { t: 'link', from, to }, () => id)).toBe(true);
}

describe('W03 pre-run mechanical validation', () => {
  it('allows the correct gear ratio and rejects moved or mixed rotors', () => {
    const design: Blueprint = {
      parts: [part('a', 'gearDrive', 400, 300), part('b', 'gearPinion', 448, 300)],
      links: [],
    };
    link(design, 'a', 'b', 'gear');
    expect(mechanicalRunIssue(design, -1)).toBeUndefined();
    design.parts[1].x += 30;
    expect(mechanicalRunIssue(design, -1)).toContain('spacing');
    design.parts[1].x -= 30;
    design.links[0].type = 'belt';
    expect(mechanicalRunIssue(design, -1)).toContain('compatible');
  });

  it('rejects recovered redundant transmission constraints', () => {
    const design: Blueprint = {
      parts: [part('a', 'pulleyDrive', 100, 100), part('b', 'pulleySmall', 280, 100)],
      links: [],
    };
    link(design, 'a', 'b', 'belt');
    design.links.push({ ...design.links[0], id: 'duplicate', from: 'b', to: 'a' });
    expect(mechanicalRunIssue(design, -1)).toContain('cyclic');
    design.links.pop();
    expect(mechanicalRunIssue(design, -2)).toContain('excess drive');
  });

  it('accepts slack ropes but blocks overlength and duplicate anchor use', () => {
    const design: Blueprint = {
      parts: [part('a', 'ropeAnchor', 400, 100), part('b', 'ball', 400, 300), part('c', 'ball', 460, 250)],
      links: [],
    };
    link(design, 'a', 'b', 'rope');
    design.parts[1].y = 250;
    expect(mechanicalRunIssue(design, -1)).toBeUndefined();
    design.parts[1].y = 350;
    expect(mechanicalRunIssue(design, -1)).toContain('stretched');
    design.parts[1].y = 250;
    design.links.push({ ...design.links[0], id: 'second', to: 'c' });
    expect(mechanicalRunIssue(design, -1)).toContain('one rope');
  });

  it('requires both hoist ports and rejects moving the connected load', () => {
    const design: Blueprint = {
      parts: [
        part('h', 'liftingBlock', 480, 100),
        part('a', 'weight', 432, 300),
        part('b', 'ball', 528, 300),
      ],
      links: [],
    };
    link(design, 'h', 'a', 'left');
    expect(mechanicalRunIssue(design, -1)).toContain('both hoist ports');
    link(design, 'h', 'b', 'right');
    expect(mechanicalRunIssue(design, -1)).toBeUndefined();
    design.parts[2].y += 20;
    expect(mechanicalRunIssue(design, -1)).toContain('connected lengths');
  });
});
