import { describe, expect, it } from 'vitest';
import { tokens } from '../../../../design/vendor/wbs/tokens.ts';
import { contextPosition, overlaps } from './context-tool-position.ts';

const anchor = { left: 125, top: 150, right: 195, bottom: 220 };
const area = { left: 0, top: 0, right: 320, bottom: 568 };

describe('part context geometry', () => {
  it('fits a phone without covering the selected part or transport', () => {
    const transport = { left: 0, right: 320, top: 490, bottom: 568 };
    const p = contextPosition(area, anchor, [transport], 5)!;
    expect(p).toBeDefined();
    const r = { left: p.left, top: p.top, right: p.left + p.width, bottom: p.top + p.height };
    expect(r.right).toBeLessThanOrEqual(area.right);
    expect(overlaps(r, anchor)).toBe(false);
    expect(overlaps(r, transport)).toBe(false);
  });

  it('keeps context actions clear of a blocking status notice', () => {
    const notice = { left: 0, right: 320, top: 490, bottom: 568 };
    const p = contextPosition(area, anchor, [notice], 5)!;
    const r = { left: p.left, top: p.top, right: p.left + p.width, bottom: p.top + p.height };
    expect(overlaps(r, notice)).toBe(false);
  });

  it('wraps into two rows when a narrow column cannot fit five buttons', () => {
    const p = contextPosition({ ...area, right: 220 }, anchor, [], 5);
    expect(p?.cols).toBe(3);
    const target = tokens.component.button.androidMinimum;
    const gap = tokens.layout.controlGap;
    const padding = 2 * (tokens.layout.panelPaddingMinimum + tokens.border.default);
    expect(p?.width).toBe(3 * target + 2 * gap + padding);
    expect(p?.height).toBe(2 * target + gap + padding);
  });

  it('does not cover an object if no safe area remains', () => {
    expect(contextPosition(area, area, [], 5)).toBeUndefined();
  });
});
