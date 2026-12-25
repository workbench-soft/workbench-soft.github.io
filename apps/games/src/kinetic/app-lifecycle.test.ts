import { afterEach, describe, expect, it, vi } from 'vitest';
import { onAppBackground, onAppForeground } from './app-lifecycle.ts';

// Only events matter here, so the page is two event targets instead of a DOM.
let visibility: DocumentVisibilityState = 'visible';
const page = new EventTarget();
const view = new EventTarget();
vi.stubGlobal('document', {
  addEventListener: page.addEventListener.bind(page),
  get visibilityState() {
    return visibility;
  },
});
vi.stubGlobal('window', { addEventListener: view.addEventListener.bind(view) });
const releases: (() => void)[] = [];
afterEach(() => releases.splice(0).forEach((release) => release()));

function subscribe() {
  const background = vi.fn<() => void>();
  const foreground = vi.fn<() => void>();
  releases.push(onAppBackground(background), onAppForeground(foreground));
  return { background, foreground };
}

describe('Kinetic app lifecycle signals', () => {
  it('maps hidden, pagehide, freeze and native pause to background', () => {
    const { background, foreground } = subscribe();
    visibility = 'hidden';
    page.dispatchEvent(new Event('visibilitychange'));
    view.dispatchEvent(new Event('pagehide'));
    page.dispatchEvent(new Event('freeze'));
    page.dispatchEvent(new Event('pause'));
    expect(background).toHaveBeenCalledTimes(4);
    expect(foreground).not.toHaveBeenCalled();
  });

  it('maps visible, pageshow and native resume to foreground', () => {
    const { background, foreground } = subscribe();
    visibility = 'visible';
    page.dispatchEvent(new Event('visibilitychange'));
    view.dispatchEvent(new Event('pageshow'));
    page.dispatchEvent(new Event('resume'));
    expect(foreground).toHaveBeenCalledTimes(3);
    expect(background).not.toHaveBeenCalled();
  });

  it('keeps notifying other subscribers when one throws and stops after release', () => {
    const failing = onAppBackground(() => {
      throw Error('storage closed');
    });
    const { background } = subscribe();
    page.dispatchEvent(new Event('pause'));
    expect(background).toHaveBeenCalledTimes(1);
    failing();
    releases.splice(0).forEach((release) => release());
    page.dispatchEvent(new Event('pause'));
    expect(background).toHaveBeenCalledTimes(1);
  });
});
