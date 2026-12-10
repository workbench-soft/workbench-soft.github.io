// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { onAppBackground, onAppForeground } from './app-lifecycle.ts';

let visibility: DocumentVisibilityState = 'visible';
Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility });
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
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('pagehide'));
    document.dispatchEvent(new Event('freeze'));
    document.dispatchEvent(new Event('pause'));
    expect(background).toHaveBeenCalledTimes(4);
    expect(foreground).not.toHaveBeenCalled();
  });

  it('maps visible, pageshow and native resume to foreground', () => {
    const { background, foreground } = subscribe();
    visibility = 'visible';
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('pageshow'));
    document.dispatchEvent(new Event('resume'));
    expect(foreground).toHaveBeenCalledTimes(3);
    expect(background).not.toHaveBeenCalled();
  });

  it('keeps notifying other subscribers when one throws and stops after release', () => {
    const failing = onAppBackground(() => {
      throw Error('storage closed');
    });
    const { background } = subscribe();
    document.dispatchEvent(new Event('pause'));
    expect(background).toHaveBeenCalledTimes(1);
    failing();
    releases.splice(0).forEach((release) => release());
    document.dispatchEvent(new Event('pause'));
    expect(background).toHaveBeenCalledTimes(1);
  });
});
