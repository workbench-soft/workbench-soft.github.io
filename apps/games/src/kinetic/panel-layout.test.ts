import { describe, expect, it } from 'vitest';
import { defaultPanelPreferences, toggleDesktopPanel, type PanelPreferences } from './panel-model.ts';
import { panelLayout, resizePanel } from './panel-layout.ts';

const wide = (): PanelPreferences => ({
  library: { width: 360, collapsed: false },
  inspector: { width: 420, collapsed: false },
});

describe('Panel layout and bounded resizing', () => {
  it('preserves the existing desktop proportions and reserves both separators', () => {
    const layout = panelLayout(defaultPanelPreferences(), 1280);
    expect(layout.compact).toBe(false);
    expect(layout.widths).toEqual({ library: 220, inspector: 225 });
    expect(layout.canvasWidth).toBe(819);
  });

  it('compresses only effective widths and restores preferred widths after widening', () => {
    const preferences = wide();
    const compactDesktop = panelLayout(preferences, 851);
    expect(compactDesktop.widths).toEqual({ library: 234, inspector: 280 });
    expect(compactDesktop.canvasWidth).toBe(321);
    expect(preferences).toEqual(wide());
    expect(panelLayout(preferences, 1280).widths).toEqual({ library: 360, inspector: 420 });
  });

  it('reserves at least 320 canvas pixels for every desktop width and collapsed combination', () => {
    for (let width = 851; width <= 1600; width += 13) {
      for (const library of [false, true])
        for (const inspector of [false, true]) {
          const preferences = wide();
          preferences.library.collapsed = library;
          preferences.inspector.collapsed = inspector;
          const layout = panelLayout(preferences, width);
          expect(layout.canvasWidth).toBeGreaterThanOrEqual(320);
          expect(layout.widths.library).toBeGreaterThanOrEqual(library ? 0 : 180);
          expect(layout.widths.inspector).toBeGreaterThanOrEqual(inspector ? 0 : 220);
          expect(
            layout.widths.library +
              layout.widths.inspector +
              layout.canvasWidth +
              8 * (Number(!library) + Number(!inspector)),
          ).toBe(width);
        }
    }
  });

  it('freezes the other effective width during an explicit resize', () => {
    const original = wide();
    const resized = resizePanel(original, 'library', 350, 851);
    expect(resized).toEqual({ library: { width: 235, collapsed: false }, inspector: { width: 280, collapsed: false } });
    expect(panelLayout(resized, 851).canvasWidth).toBe(320);
    expect(original).toEqual(wide());
    expect(resizePanel(resized, 'library', -10, 851).library.width).toBe(180);
    expect(resizePanel(resized, 'library', NaN, 851)).toEqual(resized);
  });

  it('retains a collapsed panel preference and releases its separator track', () => {
    const collapsed = toggleDesktopPanel(wide(), 'inspector');
    expect(panelLayout(collapsed, 1000).widths.inspector).toBe(0);
    expect(panelLayout(collapsed, 1000).canvasWidth).toBe(632);
    const resized = resizePanel(collapsed, 'library', 300, 1000);
    expect(resized.inspector).toEqual({ width: 420, collapsed: true });
    expect(resizePanel(collapsed, 'inspector', 300, 1000)).toEqual(collapsed);
    expect(toggleDesktopPanel(resized, 'inspector').inspector).toEqual({ width: 420, collapsed: false });
  });

  it('uses one transient sheet at the compact boundary without consuming canvas width', () => {
    for (const active of [null, 'library', 'inspector'] as const) {
      const layout = panelLayout(wide(), 850, active);
      expect(layout.compact).toBe(true);
      expect(layout.widths).toEqual({ library: 0, inspector: 0 });
      expect(layout.visible).toEqual({ library: active === 'library', inspector: active === 'inspector' });
      expect(layout.canvasWidth).toBe(850);
    }
    expect(resizePanel(wide(), 'library', 200, 390)).toEqual(wide());
    expect(panelLayout(wide(), NaN).canvasWidth).toBe(0);
    expect(panelLayout(wide(), -20).compact).toBe(true);
  });

  it('keeps the sheet for a phone on its side that is wider than the breakpoint', () => {
    for (const [width, height] of [
      [872, 362],
      [874, 402],
      [956, 440],
    ])
      expect(panelLayout(wide(), width, null, height)).toMatchObject({ compact: true, canvasWidth: width });
    expect(panelLayout(wide(), 872, null, 700).compact).toBe(false);
    expect(panelLayout(wide(), 1280, null, 400).compact).toBe(false);
  });
});
