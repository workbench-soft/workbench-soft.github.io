import { describe, expect, it } from 'vitest';
import { measureGeminiRepair } from '../../scripts/paint-browser-gemini-real-metrics.mjs';

const reference = [20, 30, 40, 255, 20, 30, 40, 255, 20, 30, 40, 255];
const before = [60, 10, 80, 255, ...reference.slice(4)];
const mask = [56, 56, 0];

describe('Real Gemini repair evidence metrics', () => {
  it('measures selected and defect error separately with a preserved exterior', () => {
    const after = [30, 20, 50, 255, ...reference.slice(4)];
    expect(measureGeminiRepair(before, after, mask, reference)).toEqual({
      selected: 2,
      outsideChanged: 0,
      defectPixels: 1,
      selectedBeforeMae: 12.5,
      selectedAfterMae: 3.75,
      defectBeforeMae: 25,
      defectAfterMae: 7.5,
    });
  });

  it('counts an exterior alpha-only mutation and clean-context damage', () => {
    const after = [...reference];
    after[4] = 100;
    after[11] = 254;
    const result = measureGeminiRepair(before, after, mask, reference);
    expect(result.outsideChanged).toBe(1);
    expect(result.defectAfterMae).toBe(0);
    expect(result.selectedAfterMae).toBe(10);
  });

  it('rejects wrong dimensions, uncovered defects and vacuous masks', () => {
    expect(() => measureGeminiRepair(before, [], mask, reference)).toThrow('Result RGBA dimensions');
    expect(() => measureGeminiRepair(before, reference, [0, 56, 0], reference)).toThrow('entire authored defect');
    expect(() => measureGeminiRepair(before, reference, [56, 56, 56], reference)).toThrow('bounded selection');
    expect(() => measureGeminiRepair(reference, reference, mask, reference)).toThrow('contains a defect');
  });
});
