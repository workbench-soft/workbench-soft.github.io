export type PanelId = 'library' | 'inspector';
export type PanelPreference = { width: number; collapsed: boolean };
export type PanelPreferences = Record<PanelId, PanelPreference>;
export type PanelWidths = Record<PanelId, number>;
export type PanelLimits = { min: number; max: number };

export const PANEL_BREAKPOINT = 850;
/** A phone on its side is wider than the breakpoint, but too low for panels beside the board. */
const LOW_WINDOW = { width: 1000, height: 480 };
export const compactViewport = (width: number, height: number) =>
  width <= PANEL_BREAKPOINT || (width <= LOW_WINDOW.width && height <= LOW_WINDOW.height);
export const compactWindow = () =>
  typeof window !== 'undefined' && compactViewport(window.innerWidth, window.innerHeight);
export const MIN_CANVAS_WIDTH = 320;
export const PANEL_SEPARATOR_WIDTH = 8;
export const PANEL_MIN_WIDTH: PanelWidths = { library: 180, inspector: 220 };
export const PANEL_MAX_WIDTH: PanelWidths = { library: 360, inspector: 420 };

export function defaultPanelPreferences(): PanelPreferences {
  return { library: { width: 220, collapsed: false }, inspector: { width: 225, collapsed: false } };
}

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

export function normalizePanelPreferences(value: unknown): PanelPreferences {
  const defaults = defaultPanelPreferences();
  const input = object(value);
  const panel = (id: PanelId): PanelPreference => {
    const entry = object(input[id]);
    const width = typeof entry.width === 'number' && Number.isFinite(entry.width) ? entry.width : defaults[id].width;
    return {
      width: Math.round(Math.max(PANEL_MIN_WIDTH[id], Math.min(PANEL_MAX_WIDTH[id], width))),
      collapsed: entry.collapsed === true,
    };
  };
  return { library: panel('library'), inspector: panel('inspector') };
}

export function toggleDesktopPanel(preferences: PanelPreferences, id: PanelId): PanelPreferences {
  const next = normalizePanelPreferences(preferences);
  next[id].collapsed = !next[id].collapsed;
  return next;
}

export function toggleMobilePanel(current: PanelId | null, id: PanelId): PanelId | null {
  return current === id ? null : id;
}
