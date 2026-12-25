import { expect, it } from 'vitest';
import { added } from './room-v3-session-document-fixture';
import { v3ResultSession } from './room-v3-session-results-fixture';

const text = { value: 'Hi', font: 'serif', size: 4, color: '#112233', x: 0, y: 0, sx: 1, sy: 1 };

const base = Array.from({ length: 8 }, () => 128);
const at = (values: Record<number, number>) => base.map((value, index) => values[index] ?? value);

it('stores a cropped result, and undoes and redoes it with the strokes under it', async () => {
  const f = await v3ResultSession();
  try {
    await f.draw(1, 40);
    await f.edit('result', { results: [f.result(at({ 1: 50, 2: 60 }), { text })] });
    const [, saved] = f.operations();
    expect(saved).toMatchObject({ kind: 'result', rect: { w: 2, h: 1 }, object: { text } });
    const states = [base, at({ 1: 40 }), at({ 1: 50, 2: 60 })];
    for (let round = 0; round < 2; round++) {
      expect(await f.session.undo()).toBe(true);
      expect(f.pixels()).toEqual(states[1]);
      expect(await f.session.undo()).toBe(true);
      expect(f.pixels()).toEqual(states[0]);
      expect(f.session.status().canUndo).toBe(false);
      expect(await f.session.redo()).toBe(true);
      expect(await f.session.redo()).toBe(true);
      expect(f.pixels()).toEqual(states[2]);
      expect(f.operations().at(-1)).toMatchObject({ object: { text } });
    }
  } finally {
    await f.close();
  }
});

it('lifts pixels into a new layer as one step', async () => {
  const f = await v3ResultSession();
  try {
    await f.edit('result', { add: [f.layer(added, 7)], results: [f.result(at({ 3: 0 }))] });
    expect(f.session.status().revision).toBe(2);
    expect([f.pixels(), f.shown().length]).toEqual([at({ 3: 0 }), 2]);
    await f.session.undo();
    expect([f.pixels(), f.shown().length]).toEqual([base, 1]);
    await f.session.redo();
    expect([f.pixels(), f.shown().length]).toEqual([at({ 3: 0 }), 2]);
  } finally {
    await f.close();
  }
});

it('keeps a result, and the own stroke under it, once a peer has painted on the layer', async () => {
  const f = await v3ResultSession();
  try {
    await f.draw(1, 40);
    await f.edit('result', { results: [f.result(at({ 1: 50 }))] });
    await f.peer(6);
    expect(f.session.status().canUndo).toBe(false);
    expect(await f.session.undo()).toBe(false);
    expect(f.pixels()).toEqual(at({ 1: 50, 6: 9 }));
  } finally {
    await f.close();
  }
});
