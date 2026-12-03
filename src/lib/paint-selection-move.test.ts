import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { separateObjectPixels } from '../../public/paint/modules/selection-move.js';

const engine = readFileSync(new URL('../../public/paint/editor-engine.js', import.meta.url), 'utf8');

describe('Selection move with background repair', () => {
  it('moves foreground only, preserves holes and repairs the original position', () => {
    const red = [220, 30, 30, 255];
    const blue = [20, 40, 100, 255];
    const original = Uint8ClampedArray.from([...red, ...blue, ...red, ...blue]);
    const coverage = Uint8ClampedArray.from([0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 0]);
    const repaired = Uint8ClampedArray.from([...blue, ...blue, ...blue, ...blue]);
    const result = separateObjectPixels(original, coverage, repaired, true);
    expect([...result.object]).toEqual([...red, 0, 0, 0, 0, ...red, 0, 0, 0, 0]);
    expect([...result.background]).toEqual([...repaired]);
    expect(result.count).toBe(2);
  });

  it('retains a deliberate manual selection even when its color matches the repair', () => {
    const rgba = new Uint8ClampedArray([10, 20, 30, 255]);
    const mask = new Uint8ClampedArray([0, 0, 0, 255]);
    expect([...separateObjectPixels(rgba, mask, rgba).object]).toEqual([...rgba]);
  });

  it('does not change pixels outside the mask', () => {
    const rgba = new Uint8ClampedArray([10, 20, 30, 255]);
    const mask = new Uint8ClampedArray(4);
    const repair = new Uint8ClampedArray([255, 255, 255, 255]);
    expect([...separateObjectPixels(rgba, mask, repair, true).background]).toEqual([...rgba]);
  });
});

describe('Alt temporary tool', () => {
  const code = engine.slice(
    engine.indexOf('function syncTemporaryTool('),
    engine.indexOf('function trackClonePointer('),
  );

  function setup(initial: string, last = 'brush') {
    return runInNewContext(`
      let tool = '${initial}', lastNonMoveTool = '${last}', altHeld = false, altReturnTool = null;
      let gesture = null;
      const touches = new Set();
      const choose = (next) => { tool = next; };
      const refreshModifierHints = () => {};
      ${code}
      ({ setAltHeld, syncTemporaryTool, tool: () => tool, setGesture: (g) => { gesture = g; } });
    `);
  }

  it('temporarily switches to Move and restores the previous tool', () => {
    const api = setup('smart');
    api.setAltHeld(true);
    expect(api.tool()).toBe('transform');
    api.setAltHeld(true);
    expect(api.tool()).toBe('transform');
    api.setAltHeld(false);
    expect(api.tool()).toBe('smart');
  });

  it('temporarily switches out of Move and restores Move on release', () => {
    const api = setup('transform', 'clone');
    api.setAltHeld(true);
    expect(api.tool()).toBe('clone');
    api.setAltHeld(false);
    expect(api.tool()).toBe('transform');
  });

  it('does not interrupt a captured gesture and restores the tool at its end', () => {
    const api = setup('brush');
    api.setAltHeld(true);
    api.setGesture({});
    api.setAltHeld(false);
    expect(api.tool()).toBe('transform');
    api.setGesture(null);
    api.syncTemporaryTool();
    expect(api.tool()).toBe('brush');
  });
});
