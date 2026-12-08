import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi } from 'vitest';
import { normalizeLayerName, requestLayerName } from '../engine/layer-rename.js';

describe('Paint layer rename dialog boundary', () => {
  it('normalizes valid names without accepting blank input', () => {
    expect(normalizeLayerName('  Ink  ')).toBe('Ink');
    expect(normalizeLayerName(null)).toBe('');
    expect(normalizeLayerName('   ')).toBe('');
    expect(normalizeLayerName('a'.repeat(200))).toHaveLength(120);
  });

  it('preserves native cancellation', () => {
    const complete = vi.fn();
    requestLayerName(new EventTarget(), 'Old', complete, () => null);
    expect(complete).toHaveBeenCalledExactlyOnceWith(null);
  });

  it('uses the native fallback only when the React dialog does not claim the request', () => {
    const target = new EventTarget();
    const complete = vi.fn();
    const fallback = vi.fn(() => 'Native');
    requestLayerName(target, 'Old', complete, fallback);
    expect(complete).toHaveBeenCalledWith('Native');
    const unregister = registerPaintPort(target, 'rename-layer', (request: { complete: (name: string) => void }) => {
      request.complete('React');
    });
    requestLayerName(target, 'Old', complete, fallback);
    expect(fallback).toHaveBeenCalledOnce();
    expect(complete).toHaveBeenLastCalledWith('React');
    unregister();
    requestLayerName(target, 'Old', complete, fallback);
    expect(complete).toHaveBeenLastCalledWith('Native');
  });
});
