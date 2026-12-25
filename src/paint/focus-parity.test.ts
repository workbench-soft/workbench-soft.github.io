import { beforeEach, expect, it, vi } from 'vitest';
import { initializeFocusParity } from './editor/focus-parity';

const listeners = new Map<string, ((event: unknown) => void)[]>();
const send = (type: string, event: unknown) => listeners.get(type)!.forEach((run) => run(event));
const body = {};
const page = {
  body,
  activeElement: body as unknown,
  addEventListener: (type: string, run: (event: unknown) => void) =>
    listeners.set(type, [...(listeners.get(type) ?? []), run]),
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
  listeners.clear();
  initializeFocusParity(page as unknown as Document);
  return () => vi.unstubAllGlobals();
});

it('focuses a clicked button when the browser left the focus elsewhere', () => {
  const button = new FakeElement();
  send('click', { target: button, detail: 1 });
  expect(button.focus).toHaveBeenCalledWith({ preventScroll: true });
});

it('leaves the focus alone for a click from code, a disabled button and a canceled press', () => {
  const button = new FakeElement();
  send('click', { target: button, detail: 0 });
  button.disabled = true;
  send('click', { target: button, detail: 1 });
  button.disabled = false;
  send('mousedown', { defaultPrevented: true });
  send('click', { target: button, detail: 1 });
  expect(button.focus).not.toHaveBeenCalled();
});

it('scrolls a control into view only when its focus is visible', () => {
  const button = new FakeElement();
  button.visibleFocus = false;
  send('focusin', { target: button });
  expect(button.scrollIntoView).not.toHaveBeenCalled();
  button.visibleFocus = true;
  send('focusin', { target: button });
  expect(button.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });
});
