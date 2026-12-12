import { describe, expect, it } from 'vitest';
import { defaultPanelPreferences, normalizePanelPreferences, toggleDesktopPanel } from './panel-model.ts';
import { PANEL_STORAGE_KEY, readPanelPreferences, savePanelPreferences } from './panel-preferences.ts';

describe('Local panel preferences', () => {
  it('returns fresh defaults and clamps finite widths without coercing malformed values', () => {
    const original = defaultPanelPreferences();
    original.library.width = 320;
    expect(defaultPanelPreferences().library.width).toBe(220);
    expect(
      normalizePanelPreferences({
        library: { width: 900, collapsed: true },
        inspector: { width: 1, collapsed: 'true' },
      }),
    ).toEqual({ library: { width: 360, collapsed: true }, inspector: { width: 220, collapsed: false } });
    for (const bad of [null, [], '200', NaN, Infinity])
      expect(normalizePanelPreferences({ library: { width: bad }, inspector: { width: bad } })).toEqual(
        defaultPanelPreferences(),
      );
    expect(normalizePanelPreferences({ library: { width: 228.4 } }).library.width).toBe(228);
  });

  it('round trips only versioned desktop state, never a transient sheet or unknown data', () => {
    let stored = '';
    const storage = {
      getItem: (key: string) => (key === PANEL_STORAGE_KEY ? stored : null),
      setItem: (key: string, value: string) => {
        expect(key).toBe(PANEL_STORAGE_KEY);
        stored = value;
      },
    };
    const preferences = toggleDesktopPanel(defaultPanelPreferences(), 'library');
    preferences.inspector.width = 310;
    savePanelPreferences({ ...preferences, mobilePanel: 'inspector' } as typeof preferences, storage);
    expect(readPanelPreferences(storage)).toEqual(preferences);
    expect(JSON.parse(stored)).toEqual({ version: 1, ...preferences });
  });

  it('restores defaults for malformed or unsupported records and validates partial records', () => {
    for (const value of ['', '{', 'null', '[]', 'true', '1', '{"version":2}', '{"version":"1"}'])
      expect(readPanelPreferences({ getItem: () => value })).toEqual(defaultPanelPreferences());
    expect(readPanelPreferences({ getItem: () => '{"version":1,"library":{"width":-100,"collapsed":true}}' })).toEqual({
      library: { width: 180, collapsed: true },
      inspector: { width: 225, collapsed: false },
    });
  });

  it('starts focused sessions with parts visible and inspector collapsed without overriding a saved layout', () => {
    const defaults = readPanelPreferences(undefined, true);
    expect(defaults.library.collapsed).toBe(false);
    expect(defaults.inspector.collapsed).toBe(true);
    const saved = JSON.stringify({ version: 1, ...defaultPanelPreferences() });
    expect(readPanelPreferences({ getItem: () => saved }, true)).toEqual(defaultPanelPreferences());
  });

  it('keeps controls usable with missing, blocked or full storage', () => {
    const unavailable = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(readPanelPreferences()).toEqual(defaultPanelPreferences());
    expect(readPanelPreferences(unavailable)).toEqual(defaultPanelPreferences());
    expect(() => savePanelPreferences(defaultPanelPreferences(), unavailable)).not.toThrow();
    expect(() => savePanelPreferences(defaultPanelPreferences())).not.toThrow();
  });
});
