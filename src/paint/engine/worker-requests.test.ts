import { describe, expect, it } from 'vitest';
import { isInpaintRequest, isSmartPrompt } from './worker-requests';

const frame = () => new Uint8ClampedArray(2 * 1 * 4);
const repair = { w: 2, h: 1, pixels: frame(), coverage: frame() };
const prompt = { id: 1, key: 'layer', w: 2, h: 1, x: 0, y: 0, method: 'ai' };

describe('Paint worker requests', () => {
  it('accepts a repair with and without its options', () => {
    expect(isInpaintRequest(repair)).toBe(true);
    expect(isInpaintRequest({ ...repair, texture: true, blend: 'auto' })).toBe(true);
  });

  it.each([
    null,
    'repair',
    { ...repair, w: 0 },
    { ...repair, h: 1.5 },
    { ...repair, w: 3 },
    { ...repair, pixels: new Uint8Array(8) },
    { ...repair, coverage: undefined },
    { ...repair, texture: 'yes' },
    { ...repair, blend: 1 },
  ])('rejects a malformed repair %#', (data) => {
    expect(isInpaintRequest(data)).toBe(false);
  });

  it('accepts a prompt for a cached or a new image', () => {
    expect(isSmartPrompt(prompt)).toBe(true);
    expect(isSmartPrompt({ ...prompt, rgba: frame() })).toBe(true);
  });

  it.each([
    undefined,
    { ...prompt, id: '1' },
    { ...prompt, key: 1 },
    { ...prompt, method: null },
    { ...prompt, w: -2 },
    { ...prompt, x: Number.NaN },
    { ...prompt, rgba: [0, 0, 0, 0] },
  ])('rejects a malformed prompt %#', (data) => {
    expect(isSmartPrompt(data)).toBe(false);
  });
});
