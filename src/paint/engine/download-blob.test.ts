import { expect, it, vi } from 'vitest';
import { downloadBlob } from './download-blob.js';

it('downloads through the supplied document and releases its URL after the delay', () => {
  const blob = new Blob(['paint']);
  const link = { href: '', download: '', click: vi.fn() } as unknown as HTMLAnchorElement;
  let release: (() => void) | undefined;
  const schedule = vi.fn((callback: () => void, delay: number) => {
    expect(delay).toBe(1000);
    release = callback;
  });
  const revokeObjectUrl = vi.fn();
  downloadBlob(blob, 'portrait.png', {
    createObjectUrl: vi.fn(() => 'blob:paint'),
    createAnchor: vi.fn(() => link),
    schedule,
    revokeObjectUrl,
  });
  expect(link.href).toBe('blob:paint');
  expect(link.download).toBe('portrait.png');
  expect(link.click).toHaveBeenCalledOnce();
  expect(revokeObjectUrl).not.toHaveBeenCalled();
  release?.();
  expect(revokeObjectUrl).toHaveBeenCalledWith('blob:paint');
});

it('schedules URL cleanup even when the anchor click fails', () => {
  const link = { click: vi.fn(() => { throw new Error('blocked'); }) } as unknown as HTMLAnchorElement;
  const schedule = vi.fn();
  const revokeObjectUrl = vi.fn();
  expect(() =>
    downloadBlob(new Blob(), 'blocked.png', {
      createObjectUrl: () => 'blob:blocked',
      createAnchor: () => link,
      schedule,
      revokeObjectUrl,
    }),
  ).toThrow('blocked');
  expect(schedule).toHaveBeenCalledOnce();
  schedule.mock.calls[0][0]();
  expect(revokeObjectUrl).toHaveBeenCalledWith('blob:blocked');
});
