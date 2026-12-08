import { awaitPaintPort } from '../../public/paint/modules/paint-port-registry.js';
import type { RegisterExportView } from './ui/export-types';
import { describe, expect, it, vi } from 'vitest';
import { encodeExport, exportFilename, validExportSize } from './engine/export-image.js';
import { setup } from './export-controller-fixture';

describe('Paint image export', () => {
  it('validates dimensions and sanitizes the filename', () => {
    expect(validExportSize(8192, 1, 8000000)).toBe(true);
    expect(validExportSize(4000, 4000, 8000000)).toBe(false);
    expect(validExportSize(NaN, 50, 8000000)).toBe(false);
    expect(exportFilename(' a/b.jpeg ', 'image/png')).toBe('a_b.png');
    expect(exportFilename('.png', 'image/png')).toBe('paint.png');
  });

  it('cancels a pending export without downloading or affecting a later export', async () => {
    const { api, field, callbacks, saveBlob, dialog, submit } = setup();
    api.open();
    const old = submit();
    field('exportCancel').onclick!();
    expect(api.isBusy()).toBe(false);
    api.open();
    const next = submit();
    callbacks[0](new Blob(['old'], { type: 'image/png' }));
    await old;
    expect(saveBlob).not.toHaveBeenCalled();
    expect(dialog.open).toBe(true);
    expect(api.isBusy()).toBe(true);
    const blob = new Blob(['new'], { type: 'image/png' });
    callbacks[1](blob);
    await next;
    expect(saveBlob).toHaveBeenCalledExactlyOnceWith(blob, 'Artwork.png');
    expect(dialog.open).toBe(false);
    expect(api.isBusy()).toBe(false);
  });

  it('registers the React export view directly and releases it on disposal', () => {
    const target = new EventTarget();
    const { api, dialog, field } = setup(target);
    const show = vi.fn();
    let dispose: (() => void) | undefined;
    awaitPaintPort<RegisterExportView>(target, 'export-view', (register) => {
      dispose = register(show);
    });
    expect(field('exportForm').onsubmit).toBeNull();
    expect(field('exportCancel').onclick).toBeNull();
    expect(field('exportFormat').onchange).toBeNull();
    expect(field('exportWidth').oninput).toBeNull();
    expect(dialog.addEventListener.mock.calls[0][2].signal?.aborted).toBe(true);
    api.open();
    expect(show).toHaveBeenCalledOnce();
    expect(dialog.open).toBe(false);
    expect(api.isOpen()).toBe(true);
    dispose?.();
    expect(api.isOpen()).toBe(false);
    api.open();
    expect(dialog.open).toBe(false);
    expect(show).toHaveBeenCalledOnce();
  });

  it('opens a React-only editor without native export markup and preserves an early command', () => {
    const target = new EventTarget();
    const { api } = setup(target, false);
    api.open();
    const show = vi.fn();
    let dispose: (() => void) | undefined;
    awaitPaintPort<RegisterExportView>(target, 'export-view', (register) => {
      dispose = register(show);
    });
    expect(show).toHaveBeenCalledOnce();
    expect(api.isOpen()).toBe(true);
    api.open();
    expect(show).toHaveBeenCalledOnce();
    dispose?.();
    expect(api.isOpen()).toBe(false);
  });

  it('releases the temporary canvas even when the requested format is unsupported', async () => {
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => ({ drawImage: vi.fn(), fillRect: vi.fn() }),
      toBlob: (cb: (blob: Blob) => void) => cb(new Blob(['png'], { type: 'image/png' })),
    };
    await expect(
      encodeExport(
        {} as HTMLCanvasElement,
        { w: 10, h: 10, mime: 'image/webp', transparent: true, background: '#fff', quality: 1 },
        () => canvas as unknown as HTMLCanvasElement,
      ),
    ).rejects.toThrow('cannot export');
    expect(canvas.width).toBe(0);
    expect(canvas.height).toBe(0);
  });
});
