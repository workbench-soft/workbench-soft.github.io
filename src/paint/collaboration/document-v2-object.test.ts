import { describe, expect, it } from 'vitest';
import { validateLayerObject } from './document-v2-object';

const text = { value: 'Styled text', font: 'serif', color: '#123456', x: -2, y: 3, sx: 1, sy: 1, size: 16 };
describe('Shared editable text styles', () => {
  it('retains optional true and false style flags without adding flags to older metadata', () => {
    expect(validateLayerObject({ text })).toEqual({ text });
    expect(validateLayerObject({ text: { ...text, bold: true, italic: false } })).toEqual({
      text: { ...text, bold: true, italic: false },
    });
    expect(validateLayerObject({ text: { ...text, bold: false, italic: true } })).toEqual({
      text: { ...text, bold: false, italic: true },
    });
  });
  it.each(['bold', 'italic'])('rejects malformed %s values instead of silently dropping the style', (field) => {
    for (const value of ['true', 1, null, {}, []])
      expect(() => validateLayerObject({ text: { ...text, [field]: value } })).toThrow('style');
  });
});
