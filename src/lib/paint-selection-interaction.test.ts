import { describe, expect, it } from 'vitest';
import { selectionAdapter } from './paint-selection-adapter-fixture';

describe('Paint selection interaction', () => {
  it('honors the visible selection mode on touch and mouse without modifiers', () => {
    for (const tool of ['smart', 'wand', 'rectSelect']) {
      for (const value of ['replace', 'add', 'subtract']) {
        const { maskMode } = selectionAdapter(tool, value);
        expect(maskMode({})).toBe(value);
      }
    }
  });

  it('preserves keyboard overrides for point selection and shape constraints', () => {
    for (const tool of ['smart', 'wand', 'rectSelect']) {
      const { maskMode } = selectionAdapter(tool);
      expect(maskMode({ altKey: true, shiftKey: true })).toBe(tool === 'rectSelect' ? 'replace' : 'add');
      expect(maskMode({ shiftKey: true })).toBe(tool === 'rectSelect' ? 'replace' : 'add');
    }
  });

  it('invalidates pending AI selection when changing layers, including switching back', () => {
    const { selectLayer, input } = selectionAdapter();
    selectLayer(1);
    expect(input.smartRequest).toBe(7);
    selectLayer(2);
    selectLayer(1);
    expect(input.smartRequest).toBe(9);
  });
});
