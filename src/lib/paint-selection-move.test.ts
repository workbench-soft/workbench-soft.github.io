import { describe, expect, it } from 'vitest';
import { separateObjectPixels } from '../../public/paint/modules/selection-move.js';
import { temporaryTool as setup } from './paint-temporary-tool-fixture';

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
