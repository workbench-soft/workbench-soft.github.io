import { describe, expect, it, vi } from 'vitest';
import { getLevel } from '../shared/machine-levels.ts';
import { PARTS } from '../shared/machine.ts';
import { goalCaptionLift, paintGoals } from './goal-overlay.ts';

describe('planar goal captions', () => {
  it('draws the caption of the relay mission above the wheel it names', () => {
    const { goals, parts } = getLevel(-60)!;
    const wheel = parts.find((part) => part.id === goals[0].id)!;
    const fillText = vi.fn<CanvasRenderingContext2D['fillText']>();
    const g = new Proxy({ fillText } as Record<string, unknown>, { get: (own, key: string) => own[key] ?? (() => {}) });
    paintGoals({ g: g as unknown as CanvasRenderingContext2D, level: -60, won: false, goalProgress: [] });
    expect(fillText.mock.calls.at(-1)![2]).toBeLessThan(wheel.y - PARTS[wheel.kind].h / 2 - 10);
  });

  it('keeps the caption by the outline when no part stands on the goal', () => {
    expect(goalCaptionLift({ id: 'receiver' }, [])).toBe(36);
  });
});
