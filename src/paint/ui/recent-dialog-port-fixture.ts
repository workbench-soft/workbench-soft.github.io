import { vi } from 'vitest';

export function recentDialogPortElements() {
  let trigger!: HTMLElement;
  const view = new EventTarget();
  const owner = Object.assign(new EventTarget(), {
    defaultView: view,
    getElementById: () => trigger,
  }) as unknown as Document;
  trigger = Object.assign(new EventTarget(), {
    ownerDocument: owner,
    onclick: null,
    setAttribute: vi.fn(),
    removeAttribute: vi.fn(),
    hasAttribute: () => false,
    focus: vi.fn(),
  }) as unknown as HTMLElement;
  return { owner, view, trigger };
}
