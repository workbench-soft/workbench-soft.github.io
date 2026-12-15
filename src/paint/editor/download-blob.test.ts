import { expect, it, vi } from 'vitest';
import { downloadBlob } from './download-blob';

it('creates, clicks and revokes downloads through the supplied owner document', () => {
  const anchor = { href: '', download: '', click: vi.fn() } as unknown as HTMLAnchorElement;
  const createObjectUrl = vi.fn(() => 'blob:paint');
  const revokeObjectUrl = vi.fn();
  let cleanup: (() => void) | undefined;
  const ownerDocument = {
    defaultView: {
      URL: { createObjectURL: createObjectUrl, revokeObjectURL: revokeObjectUrl },
      setTimeout: (callback: () => void, delay: number) => {
        expect(delay).toBe(1000);
        cleanup = callback;
        return 1;
      },
    },
    createElement: vi.fn(() => anchor),
  } as unknown as Document;
  const blob = new Blob(['paint']);
  downloadBlob(blob, 'artwork.png', ownerDocument);
  expect(createObjectUrl).toHaveBeenCalledWith(blob);
  expect(ownerDocument.createElement).toHaveBeenCalledWith('a');
  expect(anchor).toMatchObject({ href: 'blob:paint', download: 'artwork.png' });
  expect(anchor.click).toHaveBeenCalledOnce();
  cleanup?.();
  expect(revokeObjectUrl).toHaveBeenCalledWith('blob:paint');
});

it('rejects an owner document without a live window before allocating a URL', () => {
  const ownerDocument = { defaultView: null } as unknown as Document;
  expect(() => downloadBlob(new Blob(), 'artwork.png', ownerDocument)).toThrow(
    'The document cannot create download links.',
  );
});
