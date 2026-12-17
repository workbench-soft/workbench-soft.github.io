import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadBlob } from './editor/download-blob';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Paint download URL ownership', () => {
  it.each([false, true])('releases the exact URL after the download attempt (failure=%s)', (failure) => {
    vi.useFakeTimers();
    const createURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:paint-export');
    const revokeURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const link = {
      href: '',
      download: '',
      click: vi.fn(() => {
        if (failure) throw Error('Click failed.');
      }),
    };
    const createElement = vi.fn(() => link);
    const ownerDocument = {
      createElement,
      defaultView: { URL, setTimeout },
    } as unknown as Document;
    const blob = new Blob(['pixels'], { type: 'image/png' });
    const attempt = () => {
      try {
        downloadBlob(blob, 'artwork.png', ownerDocument);
        return undefined;
      } catch (error) {
        return (error as Error).message;
      }
    };
    expect(attempt()).toBe(failure ? 'Click failed.' : undefined);
    expect(createURL).toHaveBeenCalledExactlyOnceWith(blob);
    expect(createElement).toHaveBeenCalledExactlyOnceWith('a');
    expect(link.href).toBe('blob:paint-export');
    expect(link.download).toBe('artwork.png');
    expect(link.click).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(999);
    expect(revokeURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(revokeURL).toHaveBeenCalledExactlyOnceWith('blob:paint-export');
  });
});
