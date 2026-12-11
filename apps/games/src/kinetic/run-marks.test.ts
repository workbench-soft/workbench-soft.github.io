import { describe, expect, it } from 'vitest';
import type { EditorState } from './state.ts';
import { applyRunMarks, livePuffs, runMark } from './run-marks.ts';

const part = (id: string, kind: string) => [id, { id, kind, x: 100, y: 100, a: 0 }] as const;

function state(phase: EditorState['phase']) {
  const parts = [part('d', 'dynamite'), part('c', 'candle')];
  return { phase, current: new Map(parts), targets: new Map(parts) } as unknown as EditorState;
}

describe('G01 run marks on the client', () => {
  it('drops broken parts with one puff and reads marks only during a run', () => {
    const s = state('running');
    applyRunMarks(s, [
      ['c', 'burning'],
      ['d', 'broken'],
    ]);
    expect(s.current.has('d')).toBe(false);
    expect(s.targets.has('d')).toBe(false);
    expect(runMark(s, 'c')).toBe('burning');
    applyRunMarks(s, [['d', 'broken']]);
    expect(livePuffs(s, performance.now(), 700)).toHaveLength(1);
    s.phase = 'edit';
    expect(runMark(s, 'c')).toBeUndefined();
  });
});
