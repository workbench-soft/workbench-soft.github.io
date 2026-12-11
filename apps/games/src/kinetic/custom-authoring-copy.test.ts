import { describe, expect, it } from 'vitest';
import { customAuthoringCopy } from './custom-authoring-copy.ts';
import { customWorkshopsCopy } from './custom-workshops-copy.ts';

describe('Custom mission authoring text', () => {
  it('picks the Russian plural form for each count', () => {
    const t = customAuthoringCopy('ru');
    expect([1, 3, 5].map((n) => t.count(t.seconds, n))).toEqual(['1 секунда', '3 секунды', '5 секунд']);
    expect(t.count(t.solved, 21)).toBe('Эталон решён локально за 21 тик. Не опубликован.');
  });

  it('fills the viewer summary with the target and budget', () => {
    const t = customWorkshopsCopy('en');
    expect(t.count(t.summary, 1, { x: 480, y: 320, budget: 4 })).toBe(
      'Delivery target: (480, 320). Maximum 1 second. Part budget: 4.',
    );
  });
});
