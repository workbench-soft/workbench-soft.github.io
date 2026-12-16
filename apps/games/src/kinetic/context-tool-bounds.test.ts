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
  it('reserves visible status notices from context actions', () => {
    document.body.innerHTML = '<output id="notice">Placement was not applied.</output>';
    const notice = document.getElementById('notice')!;
    bounds(notice, new DOMRect(10, 480, 300, 64));
    expect(contextBlockerBounds(groupState())).toEqual([{ left: 10, top: 480, right: 310, bottom: 544 }]);
  });

  it('keeps context actions clear of the local mission reset', () => {
    document.body.innerHTML = '<button id="reset-mission">Reset mission</button>';
    bounds(document.getElementById('reset-mission')!, new DOMRect(268, 692, 110, 44));
    expect(contextBlockerBounds(groupState())).toEqual([{ left: 268, top: 692, right: 378, bottom: 736 }]);
  });

  it('reserves the visible suggestion rail without shrinking the canvas', () => {
    document.body.innerHTML = '<div id="part-suggestions"><button>Connect</button></div>';
    const rail = document.getElementById('part-suggestions')!;
    bounds(rail, new DOMRect(0, 335, 844, 55));
    expect(contextBlockerBounds(groupState())).toEqual([{ left: 0, top: 335, right: 844, bottom: 390 }]);
    rail.style.visibility = 'hidden';
    expect(contextBlockerBounds(groupState())).toEqual([]);
  });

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
