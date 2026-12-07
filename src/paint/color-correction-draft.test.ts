import { describe, expect, it } from 'vitest';
import { createColorCorrectionDraft } from './engine/color-correction-draft';
import { defaultCorrection } from './engine/color-correction-schema';

const source = Uint8ClampedArray.from([45, 65, 85, 255, 190, 210, 240, 128]);

describe('Paint P25 correction draft transaction', () => {
  it('keeps the original untouched and re-renders every preview from the source', () => {
    const draft = createColorCorrectionDraft(source, 'rev-a');
    const changed = defaultCorrection();
    changed.values.exposure = 1;
    draft.edit(changed, 'rev-a');
    const first = draft.preview('rev-a');
    first.fill(0);
    expect(draft.preview('rev-a')[0]).toBeGreaterThan(source[0]);
    expect(source[0]).toBe(45);
    expect(draft.changes()).toEqual([{ key: 'exposure', from: 0, to: 1, delta: 1 }]);
  });

  it('rejects stale revisions before an edit, Auto, preview or Apply can run', () => {
    const draft = createColorCorrectionDraft(source, 'rev-a');
    expect(() => draft.edit(defaultCorrection(), 'rev-b')).toThrow(/Image changed/);
    expect(() => draft.auto('rev-b')).toThrow(/Image changed/);
    expect(() => draft.preview('rev-b')).toThrow(/Image changed/);
    expect(() => draft.apply('rev-b')).toThrow(/Image changed/);
    expect(draft.state).toBe('open');
  });

  it('prevents use after Cancel and leaves the original revision untouched', () => {
    const draft = createColorCorrectionDraft(source, 'rev-a');
    expect(draft.cancel()).toBe(true);
    expect(draft.cancel()).toBe(false);
    expect(() => draft.preview('rev-a')).toThrow(/closed/);
    expect(() => draft.apply('rev-a')).toThrow(/closed/);
    expect(source[0]).toBe(45);
  });

  it('returns a versioned non-destructive recipe and closes on Apply', () => {
    const draft = createColorCorrectionDraft(source, 'rev-a');
    const change = defaultCorrection();
    change.values.brightness = 30;
    draft.edit(change, 'rev-a');
    const applied = draft.apply('rev-a');
    change.values.brightness = -30;
    expect(applied).toEqual({
      sourceRevision: 'rev-a',
      settings: { ...defaultCorrection(), values: { ...defaultCorrection().values, brightness: 30 } },
    });
    expect(() => draft.apply('rev-a')).toThrow(/closed/);
  });

  it('captures source and mask so external mutation cannot alter the preview', () => {
    const image = source.slice();
    const mask = new Uint8Array([255, 0]);
    const draft = createColorCorrectionDraft(image, 'rev-a', defaultCorrection(), mask);
    const settings = defaultCorrection();
    settings.values.exposure = 1;
    draft.edit(settings, 'rev-a');
    const first = draft.preview('rev-a');
    image.fill(0);
    mask.fill(0);
    expect(draft.preview('rev-a')).toEqual(first);
    expect(first.slice(4)).toEqual(source.slice(4));
  });
});
