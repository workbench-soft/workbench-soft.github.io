// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { contextBlockerBounds } from './context-tool-bounds.ts';
import { groupState } from './group-test-support.ts';

function bounds(node: Element, rect: DOMRect) {
  vi.spyOn(node, 'getBoundingClientRect').mockReturnValue(rect);
  vi.spyOn(node, 'getClientRects').mockReturnValue([rect] as unknown as DOMRectList);
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('KUX07 visible control blockers', () => {
  it('reserves an overflowing view button as well as the HUD and drops nested duplicates', () => {
    document.body.innerHTML = '<div class="canvas-top"><button id="select"></button><button id="pan"></button></div>';
    bounds(document.querySelector('.canvas-top')!, new DOMRect(10, 10, 300, 44));
    bounds(document.getElementById('select')!, new DOMRect(210, 38, 48, 48));
    bounds(document.getElementById('pan')!, new DOMRect(20, 10, 44, 44));
    const s = groupState();
    expect(contextBlockerBounds(s)).toEqual([
      { left: 10, top: 10, right: 310, bottom: 54 },
      { left: 210, top: 38, right: 258, bottom: 86 },
    ]);
  });
});
