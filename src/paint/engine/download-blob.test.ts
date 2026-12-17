import { expect, it, vi } from 'vitest';
import { downloadBlob } from './download-blob.js';

it('uses the supplied browser ports and releases its URL after the delay', () => {
  const blob = new Blob(['paint']);
  const link = { href: '', download: '', click: vi.fn() } as unknown as HTMLAnchorElement;
  const createObjectUrl = vi.fn(() => 'blob:paint');
  let release: (() => void) | undefined;
  const schedule = vi.fn((callback: () => void, delay: number) => {
    expect(delay).toBe(1000);
    release = callback;
  });
  const revokeObjectUrl = vi.fn();
  const ports = Object.freeze({
    createObjectUrl,
    createAnchor: vi.fn(() => link),
    schedule,
    revokeObjectUrl,
  });
  downloadBlob(blob, 'portrait.png', ports);
  expect(createObjectUrl).toHaveBeenCalledWith(blob);
  expect(link.href).toBe('blob:paint');
  expect(link.download).toBe('portrait.png');
  expect(link.click).toHaveBeenCalledTimes(1);
  expect(revokeObjectUrl).not.toHaveBeenCalled();
  release?.();
  expect(revokeObjectUrl).toHaveBeenCalledWith('blob:paint');
});

it('schedules URL cleanup when anchor creation or click fails', () => {
  for (const createAnchor of [
    () => {
      throw new Error('blocked creation');
    },
    () =>
      ({
        click: () => {
          throw new Error('blocked click');
        },
      }) as unknown as HTMLAnchorElement,
  ]) {
    const schedule = vi.fn();
    const revokeObjectUrl = vi.fn();
    expect(() =>
      downloadBlob(new Blob(), 'blocked.png', {
        createObjectUrl: () => 'blob:blocked',
        createAnchor,
        schedule,
        revokeObjectUrl,
      }),
    ).toThrow();
    expect(schedule).toHaveBeenCalledTimes(1);
    const cleanup = schedule.mock.calls[0]?.[0];
    cleanup?.();
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:blocked');
  }
});
