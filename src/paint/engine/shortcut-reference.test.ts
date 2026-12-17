import { expect, it, vi } from 'vitest';
import { renderShortcutReference } from './shortcut-reference.js';

it('creates every shortcut reference node in the host owner document', () => {
  const createElement = vi.fn(() => ({ textContent: '', append: vi.fn() }));
  const ownerDocument = { createElement } as unknown as Document;
  const host = {
    childElementCount: 0,
    ownerDocument,
    append: vi.fn(),
  } as unknown as HTMLElement;

  renderShortcutReference(host, {}, {});

  expect(createElement).toHaveBeenCalledWith('h3');
  expect(createElement).toHaveBeenCalledWith('dl');
  expect(createElement).toHaveBeenCalledWith('dt');
  expect(createElement).toHaveBeenCalledWith('dd');
  expect(createElement).toHaveBeenCalledWith('kbd');
});
