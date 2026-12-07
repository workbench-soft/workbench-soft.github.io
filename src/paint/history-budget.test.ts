import { describe, expect, it } from 'vitest';
import { trimHistory } from './engine/history-budget';

const canvas = (width = 10, height = 10) => ({ width, height });
const state = (...canvases: ReturnType<typeof canvas>[]) => ({ layers: canvases.map((canvas) => ({ canvas })) });

describe('Paint history memory budget', () => {
  it('counts shared copy-on-write canvases only once', () => {
    const a = canvas();
    const b = canvas();
    const current = canvas();
    const history = [state(a, current), state(a, b), state(b, current)];
    trimHistory(history, state(current).layers, 25, 800);
    expect(history).toHaveLength(3);
  });

  it('keeps the longest recent suffix and at least one undo state', () => {
    const history = [state(canvas()), state(canvas()), state(canvas())];
    const newest = history[2];
    trimHistory(history, [], 25, 800);
    expect(history).toHaveLength(2);
    trimHistory(history, [], 25, 0);
    expect(history).toEqual([newest]);
  });

  it('caps metadata-only snapshots even if no extra pixel memory is used', () => {
    const shared = canvas();
    const history = Array.from({ length: 30 }, () => state(shared));
    const newest = history.at(-1);
    trimHistory(history, state(shared).layers);
    expect(history).toHaveLength(25);
    expect(history.at(-1)).toBe(newest);
  });
  it('counts retained source rasters once without discarding the newest undo state', () => {
    const original = canvas();
    const a = canvas();
    const b = canvas();
    const history = [state(a), state(b)];
    const retained = (value: ReturnType<typeof canvas>) => (value === a || value === b ? original : null);
    trimHistory(history, [], 25, 1200, retained);
    expect(history).toHaveLength(2);
    trimHistory(history, [], 25, 800, retained);
    expect(history).toEqual([state(b)]);
  });
});
