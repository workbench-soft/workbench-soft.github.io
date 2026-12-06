import { describe, expect, it, vi } from 'vitest';
import { readModelInventory } from './engine/model-inventory';
import { createModelInventory } from './engine/model-inventory-controller';
import { modelCatalogue, modelFixture } from './model-lifecycle-fixture';
import { deferred } from './upscale-workflow-fixture';
import type { ModelStorage } from './engine/model-lifecycle-types';

function fixture() {
  const f = modelFixture();
  const ports = {
    detect: vi.fn(async (_signal: AbortSignal): Promise<ModelStorage | null> => null),
    cache: f.ports.cache,
    persisted: vi.fn(async () => false),
    busy: vi.fn(() => false),
    canPersist: () => true,
    storage: vi.fn(),
    update: vi.fn(),
  };
  return { ...f, ports, inventory: createModelInventory(modelCatalogue, ports) };
}

describe('Paint model inventory', () => {
  it('counts disk models before browser copies and reports partial runtime storage', async () => {
    const f = fixture();
    const disk = { directory: '/shared', sizes: { photo: 2000000 } };
    f.ports.detect.mockResolvedValue(disk);
    f.cache.match.mockImplementation(async (key) =>
      key.endsWith('photo-hash')
        ? new Response(null, { headers: { 'content-length': '500000' } })
        : key.endsWith('video-hash')
          ? new Response(null, { headers: { 'content-length': '1000000' } })
          : key.endsWith('.mjs')
            ? new Response(null, { headers: { 'content-length': '3000000' } })
            : undefined,
    );
    await f.inventory.refresh();
    expect(f.ports.storage).toHaveBeenCalledWith(disk);
    expect(f.ports.update).toHaveBeenCalledWith({
      rows: [
        { id: 'photo', label: 'Photo · 2.0 MB saved', downloaded: true },
        { id: 'video', label: 'Video · 1.0 MB saved', downloaded: true },
      ],
      info: 'Shared disk: /shared · models 3.0 MB · runtime 3.0 MB not fully downloaded',
      busy: false,
      persistDisabled: false,
      runtimeDisabled: false,
    });
  });

  it('does not commit obsolete storage even when detection resolves after the newest inventory', async () => {
    const f = fixture();
    const old = deferred<ModelStorage | null>();
    const latest = { directory: '/new', sizes: {} };
    f.ports.detect.mockReturnValueOnce(old.promise).mockResolvedValueOnce(latest);
    const pending = f.inventory.refresh();
    await f.inventory.refresh();
    old.resolve({ directory: '/old', sizes: {} });
    await pending;
    expect(f.ports.detect.mock.calls[0][0].aborted).toBe(true);
    expect(f.ports.storage.mock.calls).toEqual([[latest]]);
    expect(f.ports.update).toHaveBeenCalledTimes(1);
  });

  it('publishes storage only with a completed current inventory, using the latest busy state', async () => {
    const f = fixture();
    const stored = deferred<Response | undefined>();
    f.cache.match.mockReturnValueOnce(stored.promise);
    const pending = f.inventory.refresh();
    await vi.waitFor(() => expect(f.cache.match).toHaveBeenCalledTimes(1));
    expect(f.ports.storage).not.toHaveBeenCalled();
    f.ports.busy.mockReturnValue(true);
    stored.resolve(undefined);
    await pending;
    expect(f.ports.storage).toHaveBeenCalledWith(null);
    expect(f.ports.update).toHaveBeenCalledWith(
      expect.objectContaining({ busy: true, persistDisabled: true, runtimeDisabled: true }),
    );
  });

  it('retains accepted storage if a later inventory fails', async () => {
    const f = fixture();
    const disk = { directory: '/accepted', sizes: {} };
    f.ports.detect.mockResolvedValueOnce(disk).mockRejectedValueOnce(new Error('Storage unavailable'));
    await f.inventory.refresh();
    await f.inventory.refresh();
    expect(f.ports.storage.mock.calls).toEqual([[disk]]);
    expect(f.ports.update).toHaveBeenLastCalledWith({ info: 'Storage unavailable' });
  });

  it('supports unavailable browser cache and rejected persistence queries', async () => {
    const inventory = await readModelInventory(modelCatalogue, new AbortController().signal, {
      detect: async () => null,
      cache: async () => null,
      persisted: async () => {
        throw new Error('Denied');
      },
    });
    expect(inventory.storage).toBeNull();
    expect(inventory.runtimeCount).toBe(0);
    expect(inventory.rows.every((row) => !row.downloaded)).toBe(true);
    expect(inventory.info).toContain('Browser storage (may be cleared by the browser)');
  });
});
