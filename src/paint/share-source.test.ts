import { describe, expect, it, vi } from 'vitest';
import { createShareSource } from './engine/share-source';

function fixture() {
  let revision: unknown = Symbol();
  let busy = false;
  let local = true;
  const capture = vi.fn(() => ({ width: 2, height: 2, layers: [] }));
  const settle = vi.fn();
  const port = createShareSource({
    revision: () => revision,
    busy: () => busy,
    local: () => local,
    settle,
    capture,
    summary: () => ({ name: 'Local artwork', width: 2, height: 2, layers: 1, bytes: 16 }),
    id: () => crypto.randomUUID(),
  });
  return {
    port,
    capture,
    settle,
    change: () => {
      revision = Symbol();
    },
    busy: () => {
      busy = true;
    },
    shared: () => {
      local = false;
    },
  };
}
describe('explicit sharing capture', () => {
  it('previews without reading pixels and consumes only the confirmed revision once', () => {
    const f = fixture();
    const preview = f.port.preview();
    expect(f.capture).not.toHaveBeenCalled();
    expect(f.settle).toHaveBeenCalledOnce();
    expect(preview).toMatchObject({ layers: 1, bytes: 16 });
    expect(f.port.capture(preview.id)).toMatchObject({ width: 2, height: 2 });
    expect(() => f.port.capture(preview.id)).toThrow('changed');
    expect(f.capture).toHaveBeenCalledOnce();
  });
  it.each(['change', 'busy', 'shared'] as const)('does not capture after %s invalidates consent', (action) => {
    const f = fixture();
    const preview = f.port.preview();
    f[action]();
    expect(() => f.port.capture(preview.id)).toThrow('changed');
    expect(f.capture).not.toHaveBeenCalled();
  });
  it('invalidates an older preview even if the document has not changed', () => {
    const f = fixture();
    const first = f.port.preview();
    f.port.preview();
    expect(() => f.port.capture(first.id)).toThrow('changed');
    expect(f.capture).not.toHaveBeenCalled();
  });
});
