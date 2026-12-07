import { describe, expect, it } from 'vitest';
import { awaitPaintPort } from './engine/paint-port-registry.js';
import { setup } from './export-controller-fixture';
import type { ExportRequest, RegisterExportView } from './ui/export-types';

describe('Paint native export fields and request ownership', () => {
  it('updates sizes, aspect ratio, quality and format, then releases handlers', async () => {
    const target = new EventTarget();
    const { api, field, scale, callbacks, submit } = setup(target);
    field('exportLock').checked = true;
    field('exportTransparent').checked = true;
    api.open();
    expect(field('exportWidth').value).toBe('100');
    expect(field('exportHeight').value).toBe('50');
    expect(field('exportQualityOption').hidden).toBe(true);
    expect(field('exportBackgroundOption').hidden).toBe(true);
    scale.onclick!();
    expect(field('exportWidth').value).toBe('200');
    expect(field('exportHeight').value).toBe('100');
    field('exportWidth').value = '300';
    field('exportWidth').oninput!();
    expect(field('exportHeight').value).toBe('150');
    field('exportHeight').value = '40';
    field('exportHeight').oninput!();
    expect(field('exportWidth').value).toBe('80');
    field('exportLock').checked = false;
    field('exportWidth').value = '60';
    field('exportWidth').oninput!();
    expect(field('exportHeight').value).toBe('40');
    field('exportLock').checked = true;
    field('exportLock').onchange!();
    expect(field('exportHeight').value).toBe('30');
    field('exportFormat').value = 'image/jpeg';
    field('exportFormat').onchange!();
    expect(field('exportQualityOption').hidden).toBe(false);
    expect(field('exportTransparent').disabled).toBe(true);
    expect(field('exportBackgroundOption').hidden).toBe(false);
    field('exportQuality').value = '75';
    field('exportQuality').oninput!();
    expect(field('exportQualityValue').textContent).toBe('75%');
    field('exportWidth').value = '8193';
    await submit();
    expect(field('exportError').textContent).toContain('8192 pixels per side');
    expect(field('exportWidth').focus).toHaveBeenCalledOnce();
    expect(callbacks).toHaveLength(0);
    awaitPaintPort<RegisterExportView>(target, 'export-view', (register) => {
      register(() => {});
    });
    expect(api.isOpen()).toBe(false);
    expect(scale.onclick).toBeNull();
    expect(field('exportWidth').oninput).toBeNull();
    expect(field('exportHeight').oninput).toBeNull();
  });

  it('rejects a stale React request without cancelling the replacement', async () => {
    const target = new EventTarget();
    const { api, callbacks, saveBlob } = setup(target, false);
    const requests: ExportRequest[] = [];
    awaitPaintPort<RegisterExportView>(target, 'export-view', (register) => {
      register((request) => requests.push(request));
    });
    const options = { w: 20, h: 10, mime: 'image/png', quality: 1, transparent: true, background: '#fff' };
    api.open();
    const old = requests[0];
    const pending = old.submit('old', options);
    old.close();
    api.open();
    const next = requests[1].submit('new', options);
    expect(await old.submit('stale', options)).toEqual({ status: 'cancelled' });
    old.close();
    callbacks[0](new Blob(['old'], { type: 'image/png' }));
    expect(await pending).toEqual({ status: 'cancelled' });
    expect(api.isBusy()).toBe(true);
    const blob = new Blob(['new'], { type: 'image/png' });
    callbacks[1](blob);
    expect(await next).toEqual({ status: 'saved' });
    expect(saveBlob).toHaveBeenCalledExactlyOnceWith(blob, 'new.png');
  });
});
