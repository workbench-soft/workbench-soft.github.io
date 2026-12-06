import { describe, expect, it } from 'vitest';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import { detailedCorrectionChanges } from './engine/color-correction-detailed-changes';
import { createColorCorrectionDraft } from './engine/color-correction-draft';
import { correctionValueLabel } from './engine/color-correction-changes';

describe('P25 complete parameter transparency', () => {
  it('lists strength, advanced numeric controls and original/new curve points', () => {
    const before = defaultAdvancedCorrection();
    const after = defaultAdvancedCorrection();
    after.strength = 60;
    after.advanced.levels.gamma = 2;
    after.advanced.mixer.red.hue = -20;
    after.advanced.curves.master.splice(1, 0, { x: 0.5, y: 0.7 });
    const changes = detailedCorrectionChanges(before, after);
    expect(changes).toContainEqual({ kind: 'number', key: 'strength', from: 100, to: 60, delta: -40 });
    expect(changes).toContainEqual({ kind: 'number', key: 'levels.gamma', from: 1, to: 2, delta: 1 });
    expect(changes).toContainEqual({ kind: 'number', key: 'mixer.red.hue', from: 0, to: -20, delta: -20 });
    const curve = changes.find((change) => change.kind === 'curve');
    expect(curve).toEqual({
      kind: 'curve',
      key: 'curves.master',
      from: before.advanced.curves.master,
      to: after.advanced.curves.master,
    });
    expect(detailedCorrectionChanges(after, after)).toEqual([]);
  });

  it('reports Auto deltas against the immediately preceding manual draft, not the opening state', () => {
    const source = new Uint8ClampedArray(256 * 4);
    for (let i = 0; i < 256; i++) {
      const value = 25 + Math.round((155 * i) / 255);
      source.set([value, value, value, 255], i * 4);
    }
    const draft = createColorCorrectionDraft(source, 'a', defaultAdvancedCorrection());
    const manual = defaultAdvancedCorrection();
    manual.values.exposure = -0.6;
    draft.edit(manual, 'a');
    const result = draft.auto('a');
    const exposure = result.changes.find((change) => change.key === 'exposure');
    expect(exposure?.from).toBe(-0.6);
    expect(exposure?.to).toBe(result.proposed.values.exposure);
    expect(result.detailedChanges).toContainEqual({ kind: 'number', key: 'exposure', ...exposure });
    expect(draft.changes().find((change) => change.key === 'exposure')?.from).toBe(0);
  });

  it('does not hide fractional manual parameter precision', () => {
    expect(correctionValueLabel('exposure', 0.125)).toBe('+0.125 EV');
    expect(correctionValueLabel('shadows', -1.25)).toBe('-1.25');
  });
});
