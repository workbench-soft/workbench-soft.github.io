// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { contextBlockerBounds } from './context-tool-bounds.ts';
import { groupState } from './group-test-support.ts';

const place = (selector: string, rect: DOMRect) => {
  const node = document.querySelector(selector)!;
  vi.spyOn(node, 'getBoundingClientRect').mockReturnValue(rect);
  vi.spyOn(node, 'getClientRects').mockReturnValue([rect] as unknown as DOMRectList);
};
const rail = '<main><h1>Workshop</h1><div id="part-suggestions"><button>Connect</button></div></main>';
let blocked: ReturnType<typeof contextBlockerBounds>;

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('Context actions beside a status notice', () => {
  beforeEach(() => {
    document.body.innerHTML = '<main><output id="notice">Placement was not applied.</output></main>';
    place('#notice', new DOMRect(10, 480, 300, 64));
    blocked = contextBlockerBounds(groupState());
  });

  it('leave its place free', () => {
    expect(blocked).toEqual([{ left: 10, top: 480, right: 310, bottom: 544 }]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Context actions beside the local mission reset', () => {
  beforeEach(() => {
    document.body.innerHTML = '<main><button id="reset-mission">Reset mission</button></main>';
    place('#reset-mission', new DOMRect(268, 692, 110, 44));
    blocked = contextBlockerBounds(groupState());
  });

  it('keep clear of it', () => {
    expect(blocked).toEqual([{ left: 268, top: 692, right: 378, bottom: 736 }]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Context actions beside the suggestion rail', () => {
  beforeEach(() => {
    document.body.innerHTML = rail;
    place('#part-suggestions', new DOMRect(0, 335, 844, 55));
    blocked = contextBlockerBounds(groupState());
  });

  it('reserve the visible rail without shrinking the canvas', () => {
    expect(blocked).toEqual([{ left: 0, top: 335, right: 844, bottom: 390 }]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Context actions beside a hidden suggestion rail', () => {
  beforeEach(() => {
    document.body.innerHTML = rail;
    place('#part-suggestions', new DOMRect(0, 335, 844, 55));
    document.getElementById('part-suggestions')!.style.visibility = 'hidden';
    blocked = contextBlockerBounds(groupState());
  });

  it('use its place', () => {
    expect(blocked).toEqual([]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
