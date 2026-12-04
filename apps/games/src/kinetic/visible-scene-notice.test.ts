import { afterEach, describe, expect, it, vi } from 'vitest';
import { visibleSceneCentre } from './visible-scene-centre.ts';
import { selectionActionState } from './selection-action-test-support.ts';

afterEach(() => vi.unstubAllGlobals());
describe('Stable visible paste target', () => {
  it('reserves the notice band instead of following its changing clipboard progress text', () => {
    const s = selectionActionState();
    let noticeHeight = 44;
    const node = (transport: boolean) => ({
      getClientRects: () => [{}],
      matches: (selector: string) => transport && selector === '.transport',
      getBoundingClientRect: () =>
        transport
          ? { left: 100, top: 530, right: 300, bottom: 580 }
          : { left: 100, top: 520 - noticeHeight, right: 300, bottom: 520 },
    });
    vi.stubGlobal('document', {
      querySelectorAll: (selector: string) => (selector.includes('#notice') ? [node(true), node(false)] : [node(true)]),
    });
    vi.stubGlobal('getComputedStyle', () => ({ visibility: 'visible' }));
    Object.assign(s.board, { getBoundingClientRect: () => ({ left: 0, top: 0, right: 400, bottom: 600 }) });
    const before = visibleSceneCentre(s);
    noticeHeight = 14;
    expect(visibleSceneCentre(s)).toEqual(before);
    expect(before).toEqual({ x: 200, y: 239 });
  });
});
