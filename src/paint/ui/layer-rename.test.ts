import { describe, expect, it, vi } from 'vitest';
import { normalizeLayerName, requestLayerName } from '../../../public/paint/modules/layer-rename.js';

describe('Paint layer rename dialog boundary', () => {
  it('normalizes valid names without accepting blank input', () => {
    expect(normalizeLayerName('  Ink  ')).toBe('Ink');
    expect(normalizeLayerName(null)).toBe('');
    expect(normalizeLayerName('   ')).toBe('');
    expect(normalizeLayerName('a'.repeat(200))).toHaveLength(120);
  });

  it('uses the native fallback only when the React dialog does not claim the request', () => {
    const target = new EventTarget();
    const complete = vi.fn();
    const fallback = vi.fn(() => 'Native');
    requestLayerName(target, 'Old', complete, fallback);
    expect(complete).toHaveBeenCalledWith('Native');
    target.addEventListener('paint:rename-layer', (event) => {
      event.preventDefault();
      (event as CustomEvent).detail.complete('React');
    });
    requestLayerName(target, 'Old', complete, fallback);
    expect(fallback).toHaveBeenCalledOnce();
    expect(complete).toHaveBeenLastCalledWith('React');
  });
});
