import { describe, expect, it } from 'vitest';
import { sampleReplayParts } from './replay-render-state.ts';
import { previewIndex } from './replay-test-fixture.ts';
import type { Part } from '../shared/machine.ts';

describe('Read-only replay presentation', () => {
  it('interpolates only preview poses, holds digital state and reuses the same body objects when seeking', () => {
    const source: Part[] = [{ id: 'ball', kind: 'ball', x: 0, y: 0, a: 0 }];
    const preview = source.map((p) => ({ ...p })),
      identity = preview[0],
      signals = new Set<string>();
    const index = previewIndex(),
      before = structuredClone(index);
    expect(sampleReplayParts(index, 2, preview, signals)).toBe(2);
    expect(preview[0]).toMatchObject({ x: 102, y: 204 });
    expect(signals.size).toBe(0);
    sampleReplayParts(index, 7, preview, signals);
    expect(signals.has('ball')).toBe(true);
    sampleReplayParts(index, 8, preview, signals);
    expect(signals.size).toBe(0);
    sampleReplayParts(index, 0, preview, signals);
    expect(preview[0]).toBe(identity);
    expect(index).toEqual(before);
    expect(source[0]).toEqual({ id: 'ball', kind: 'ball', x: 0, y: 0, a: 0 });
  });
  it('shows live switch position independently from the sampled HIGH bit', () => {
    const part: Part = { id: 'switch', kind: 'manualSwitch', x: 0, y: 0, a: 0, switchOn: false };
    const index = previewIndex(),
      signals = new Set<string>();
    index.signals.set([0, 2, 1]);
    sampleReplayParts(index, 4, [part], signals);
    expect(part.switchOn).toBe(true);
    expect(signals.size).toBe(0);
    sampleReplayParts(index, 8, [part], signals);
    expect(part.switchOn).toBe(false);
    expect(signals.has('switch')).toBe(true);
    sampleReplayParts(index, 0, [part], signals);
    expect(part.switchOn).toBe(false);
    expect(signals.size).toBe(0);
  });
});
