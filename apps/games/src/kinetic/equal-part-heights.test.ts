// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { equalizePartHeights } from './equal-part-heights.ts';

function tile(height: number, hidden = false) {
  const wrapper = document.createElement('div');
  wrapper.className = 'part-tile';
  wrapper.hidden = hidden;
  const part = document.createElement('button');
  part.className = 'part';
  part.getBoundingClientRect = () => ({ height }) as DOMRect;
  wrapper.append(part);
  return wrapper;
}

describe('equalizePartHeights', () => {
  it('sizes every part button to the tallest visible one across family grids', () => {
    const root = document.createElement('div');
    root.append(tile(135.5), tile(199.5), tile(400, true), tile(151.5));
    equalizePartHeights(root);
    expect(root.style.getPropertyValue('--part-block-size')).toBe('199.5px');
  });

  it('clears the size when no part is visible', () => {
    const root = document.createElement('div');
    root.style.setProperty('--part-block-size', '90px');
    root.append(tile(120, true));
    equalizePartHeights(root);
    expect(root.style.getPropertyValue('--part-block-size')).toBe('');
  });

  it('keeps the last size while the closed panel has no layout', () => {
    const root = document.createElement('div');
    root.style.setProperty('--part-block-size', '121.5px');
    root.append(tile(0), tile(0));
    equalizePartHeights(root);
    expect(root.style.getPropertyValue('--part-block-size')).toBe('121.5px');
  });

  it('puts back the panel scroll moved while measuring', () => {
    const panel = document.createElement('div');
    panel.className = 'panel-body';
    const root = document.createElement('div');
    const part = tile(120);
    part.firstElementChild!.getBoundingClientRect = () => {
      panel.scrollTop = 40;
      return { height: 120 } as DOMRect;
    };
    root.append(part);
    panel.append(root);
    panel.scrollTop = 900;
    equalizePartHeights(root);
    expect(panel.scrollTop).toBe(900);
  });
});
