import { beforeEach, expect, it, vi } from 'vitest';
import { initializeFocusParity } from './editor/focus-parity';

const listeners = new Map<string, (event: unknown) => void>();
const body = {};
const page = {
  body,
  activeElement: body as unknown,
  addEventListener: (type: string, run: (event: unknown) => void) => listeners.set(type, run),
};

class FakeElement {
  disabled = false;
  visibleFocus = true;
  ownerDocument = page;
  focus = vi.fn(() => (page.activeElement = this));
  scrollIntoView = vi.fn();
  closest = () => this;
  matches = (selector: string) => selector !== ':focus-visible' || this.visibleFocus;
}

beforeEach(() => {
  vi.stubGlobal('Element', FakeElement);
  vi.stubGlobal('HTMLElement', FakeElement);
  page.activeElement = body;
  initializeFocusParity(page as unknown as Document);
  return () => vi.unstubAllGlobals();
});

it('focuses a clicked button when the browser left the page without focus', () => {
  const button = new FakeElement();
  listeners.get('click')!({ target: button, detail: 1 });
  expect(button.focus).toHaveBeenCalledWith({ preventScroll: true });
});

it('keeps the focus of a field, of a disabled button and of a click from code', () => {
  const button = new FakeElement();
  listeners.get('click')!({ target: button, detail: 0 });
  button.disabled = true;
  listeners.get('click')!({ target: button, detail: 1 });
  button.disabled = false;
  page.activeElement = new FakeElement();
  listeners.get('click')!({ target: button, detail: 1 });
  expect(button.focus).not.toHaveBeenCalled();
});

it('scrolls a control into view only when its focus is visible', () => {
  const button = new FakeElement();
  button.visibleFocus = false;
  listeners.get('focusin')!({ target: button });
  expect(button.scrollIntoView).not.toHaveBeenCalled();
  button.visibleFocus = true;
  listeners.get('focusin')!({ target: button });
  expect(button.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });
});
