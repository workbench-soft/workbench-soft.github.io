import { expect, it, vi } from 'vitest';
import { requestDropMode } from './file-drop-dialog.js';

const leave = vi.fn();
const enter = vi.fn(() => leave);
vi.mock('./paint-port-registry.js', () => ({
  getPaintPort: () => ({ enter: () => enter() }),
  requestPaintView: vi.fn(() => false),
}));

it('creates the drop dialog and restores focus in the supplied owner document', async () => {
  let close: (() => void) | undefined;
  const dialog = {
    dataset: {},
    setAttribute: vi.fn(),
    append: vi.fn(),
    addEventListener: vi.fn((event: string, callback: () => void) => {
      if (event === 'close') close = callback;
    }),
    remove: vi.fn(),
    showModal: vi.fn(),
    close: vi.fn(() => close?.()),
  };
  const buttons: Array<{ textContent: string; addEventListener: ReturnType<typeof vi.fn> }> = [];
  const target = { focus: vi.fn() };
  const ownerDocument = {
    activeElement: null,
    defaultView: null,
    body: { append: vi.fn() },
    createElement: vi.fn((tag: string) => {
      if (tag === 'dialog') return dialog;
      if (tag === 'button') {
        const button = { textContent: '', addEventListener: vi.fn() };
        buttons.push(button);
        return button;
      }
      return { setAttribute: vi.fn(), append: vi.fn(), className: '' };
    }),
    getElementById: vi.fn(() => target),
  } as unknown as Document;

  const result = requestDropMode(1, ownerDocument);
  const newLayer = buttons.find((button) => button.textContent === 'New layer')!;
  const click = newLayer.addEventListener.mock.calls[0]?.[1] as (() => void) | undefined;
  expect(enter).toHaveBeenCalledOnce();
  expect(leave).not.toHaveBeenCalled();
  click?.();
  expect(leave).toHaveBeenCalledOnce();

  await expect(result).resolves.toBe('layer');
  expect(ownerDocument.body.append).toHaveBeenCalledWith(dialog);
  expect(ownerDocument.getElementById).toHaveBeenCalledWith('stage');
  expect(target.focus).toHaveBeenCalledWith({ preventScroll: true });
});
