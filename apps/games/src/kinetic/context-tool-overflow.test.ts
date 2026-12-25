// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { contextBlockerBounds } from './context-tool-bounds.ts';
import { groupState } from './group-test-support.ts';

const place = (selector: string, rect: DOMRect) => {
  const node = document.querySelector(selector)!;
  vi.spyOn(node, 'getBoundingClientRect').mockReturnValue(rect);
  vi.spyOn(node, 'getClientRects').mockReturnValue([rect] as unknown as DOMRectList);
};
let blocked: ReturnType<typeof contextBlockerBounds>;

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('Context actions beside an overflowing view button', () => {
  beforeEach(() => {
    document.body.innerHTML =
      '<main><div class="canvas-top"><button id="select">Select</button><button id="pan">Pan</button></div></main>';
    place('.canvas-top', new DOMRect(10, 10, 300, 44));
    place('#select', new DOMRect(210, 38, 48, 48));
    place('#pan', new DOMRect(20, 10, 44, 44));
    blocked = contextBlockerBounds(groupState());
  });

  it('reserve it as well as the HUD and drop nested duplicates', () => {
    expect(blocked).toEqual([
      { left: 10, top: 10, right: 310, bottom: 54 },
      { left: 210, top: 38, right: 258, bottom: 86 },
    ]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
