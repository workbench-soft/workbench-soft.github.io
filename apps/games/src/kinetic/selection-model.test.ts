import { describe, expect, it } from 'vitest';
import { selectionDetails, selectionOptions } from './selection-model.ts';
import type { Part } from '../shared/machine.ts';

const ball: Part = { id: 'ball', kind: 'ball', x: 100, y: 100, a: 0 };

describe('Inspector selection model', () => {
  it('keeps labels and physical properties stable when positions change', () => {
    const moved = { ...ball, x: 200, a: 1 };
    expect(selectionOptions([moved])).toEqual(selectionOptions([ball]));
    expect(selectionDetails(moved)).toEqual(selectionDetails(ball));
    expect(selectionDetails(ball)).toMatchObject({
      name: 'Brass ball',
      size: '44 × 44 px',
      movement: 'Dynamic',
      friction: 0.45,
      restitution: 0.18,
    });
  });

  it('distinguishes locked fixtures and mechanism movement', () => {
    const fixture: Part = { ...ball, id: 'challenge-platform', kind: 'beam' };
    expect(selectionOptions([fixture])[0].label).toBe('1. Platform (locked)');
    expect(selectionDetails(fixture)).toMatchObject({ locked: true, movement: 'Fixed' });
    expect(selectionDetails({ ...ball, kind: 'lever' })?.movement).toBe('Pivoting');
    expect(selectionDetails({ ...ball, kind: 'hamster' })?.movement).toBe('Motor-driven');
    expect(selectionDetails(undefined)).toBeNull();
  });
});
