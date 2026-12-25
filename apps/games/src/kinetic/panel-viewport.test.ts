// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PanelController } from './panel-controller.ts';
import { bindPanelViewport } from './panel-viewport.ts';

const page = '<main><h1>Workshop</h1></main>';
const keyboard = { height: 404, offsetTop: 310, pageTop: 310 };
const open = { top: 254, height: 404 };
let state: PanelController;
const placed = () => ({ top: state.top, height: state.height });

class StillObserver {
  observe() {}
}

function place(view: { height: number; offsetTop: number; pageTop: number }, scroll: number, rootTop: number) {
  vi.stubGlobal('ResizeObserver', StillObserver);
  vi.stubGlobal('scrollY', scroll);
  vi.stubGlobal('visualViewport', { ...view, addEventListener() {} });
  const root = document.querySelector('main')!;
  Object.defineProperties(root, { clientWidth: { value: 402 }, clientHeight: { value: 658 } });
  root.getBoundingClientRect = () => ({ top: rootTop }) as DOMRect;
  state = { model: { compact: true, visible: {} }, update() {} } as unknown as PanelController;
  bindPanelViewport(root, state, () => {});
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

// Measured in Safari on an iPhone 17 simulator: the scroll is in offsetTop and in the rectangle.
describe('Panels above a phone keyboard in Safari', () => {
  beforeEach(() => {
    document.body.innerHTML = page;
    place(keyboard, 310, -254);
  });

  it('stay on the visible part of the page', () => {
    expect(placed()).toEqual(open);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

// The standard: only the visual viewport moves.
describe('Panels above a phone keyboard by the standard', () => {
  beforeEach(() => {
    document.body.innerHTML = page;
    place(keyboard, 0, 56);
  });

  it('stay on the visible part of the page', () => {
    expect(placed()).toEqual(open);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Panels without a keyboard', () => {
  beforeEach(() => {
    document.body.innerHTML = page;
    place({ height: 714, offsetTop: 0, pageTop: 0 }, 0, 56);
  });

  it('take the whole height', () => {
    expect(placed()).toEqual({ top: 0, height: 658 });
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
