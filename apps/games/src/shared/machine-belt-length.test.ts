import { describe, expect, it } from 'vitest';
import { bodies, type Link, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { makeConnection } from './machine-wires.ts';
import { MAX_BELT_LENGTH } from './machine-transmission-rules.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';

const at = (id: string, kind: Part['kind'], x: number, y = 300): Part => ({ id, kind, x, y, a: 0 });
const crank = { ...at('crank', 'handCrank', 100), switchOn: true };
const fan = (x: number) => at('fan', 'beltFan', x);
const belt: Link = { id: 'belt', from: 'crank', to: 'fan', length: 200, type: 'belt' };
const design = (gap: number) => ({ parts: [crank, fan(100 + gap)], links: [belt] });
const spin = (gap: number) => {
  const items = bodies({ parts: [crank, fan(100 + gap)], links: [belt] });
  for (let tick = 0; tick < 90; tick++) step(items, [belt]);
  return Math.abs(items.find((part) => part.id === 'fan')!.spin ?? 0);
};

describe('G07 belt length limit', () => {
  it('forms a belt up to the limit between pulley centres and refuses one past it', () => {
    expect(MAX_BELT_LENGTH).toBe(480);
    expect(makeConnection(crank, fan(100 + MAX_BELT_LENGTH), [], -1, 'b')).toMatchObject({ type: 'belt' });
    expect(makeConnection(crank, fan(101 + MAX_BELT_LENGTH), [], -1, 'b')).toBeUndefined();
  });

  it('rejects a run whose belted parts moved too far apart, and drives nothing across that gap', () => {
    expect(mechanicalRunIssue(design(MAX_BELT_LENGTH), -1)).toBeUndefined();
    expect(mechanicalRunIssue(design(MAX_BELT_LENGTH + 40), -1)).toBeDefined();
    expect(spin(300)).toBeGreaterThan(1);
    expect(spin(MAX_BELT_LENGTH + 40)).toBeLessThan(0.05);
  });
});
