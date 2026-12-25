// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import type { PanelController } from './panel-controller.ts';
import { bindPanelViewport } from './panel-viewport.ts';

afterEach(() => vi.unstubAllGlobals());

function place(view: { height: number; offsetTop: number; pageTop: number }, scroll: number, rootTop: number) {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
    },
  );
  vi.stubGlobal('scrollY', scroll);
  vi.stubGlobal('visualViewport', { ...view, addEventListener() {} });
  const root = document.createElement('main');
  Object.defineProperties(root, { clientWidth: { value: 402 }, clientHeight: { value: 658 } });
  root.getBoundingClientRect = () => ({ top: rootTop }) as DOMRect;
  const state = { model: { compact: true, visible: {} }, update() {} } as unknown as PanelController;
  bindPanelViewport(root, state, () => {});
  return { top: state.top, height: state.height };
}

it('keeps the panels on the visible part of the page above a phone keyboard', () => {
  const open = { top: 254, height: 404 };
  // Measured in Safari on an iPhone 17 simulator: the scroll is in offsetTop and in the rectangle.
  expect(place({ height: 404, offsetTop: 310, pageTop: 310 }, 310, -254)).toEqual(open);
  // The standard: only the visual viewport moves.
  expect(place({ height: 404, offsetTop: 310, pageTop: 310 }, 0, 56)).toEqual(open);
  expect(place({ height: 714, offsetTop: 0, pageTop: 0 }, 0, 56)).toEqual({ top: 0, height: 658 });
});
