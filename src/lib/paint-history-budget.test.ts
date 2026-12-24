import { describe, expect, it } from 'vitest';
import { trimHistory } from '../../public/paint/modules/history-budget.js';

describe('Paint history budget', () => {
  const canvas = () => ({ width: 10, height: 10 });
  const state = (...canvases: ReturnType<typeof canvas>[]) => ({ layers: canvases.map((canvas) => ({ canvas })) });

  it('counts shared canvases once and does not count current layers', () => {
    const shared = canvas();
    const current = canvas();
    const history = [state(shared, current), state(shared), state(shared, current)];
    trimHistory(history, [{ canvas: current }], 25, 400);
    expect(history).toHaveLength(3);
  });

  it('removes oldest snapshots until the unique byte budget is met', () => {
    const a = canvas();
    const b = canvas();
    const c = canvas();
    const history = [state(a, b), state(b), state(c)];
    trimHistory(history, [], 25, 400);
    expect(history).toEqual([state(c)]);
  });

  it('keeps at least the last undo snapshot even when large', () => {
    const history = [state(canvas()), state(canvas())];
    trimHistory(history, [], 25, 1);
    expect(history).toHaveLength(1);
  });
});
