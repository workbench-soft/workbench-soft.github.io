import {
  compactViewport,
  MIN_CANVAS_WIDTH,
  PANEL_SEPARATOR_WIDTH,
  PANEL_MIN_WIDTH,
  PANEL_MAX_WIDTH,
  normalizePanelPreferences,
  type PanelId,
  type PanelPreferences,
  type PanelWidths,
  type PanelLimits,
} from './panel-model.ts';

export type PanelLayout = {
  compact: boolean;
  widths: PanelWidths;
  visible: Record<PanelId, boolean>;
  limits: Record<PanelId, PanelLimits>;
  canvasWidth: number;
};

export function panelLayout(
  preferences: PanelPreferences,
  viewportWidth: number,
  mobilePanel: PanelId | null = null,
  windowHeight = Infinity,
): PanelLayout {
  const prefs = normalizePanelPreferences(preferences);
  const viewport = Number.isFinite(viewportWidth) ? Math.max(0, Math.floor(viewportWidth)) : 0;
  const compact = compactViewport(viewport, windowHeight);
  const visible = {
    library: compact ? mobilePanel === 'library' : !prefs.library.collapsed,
    inspector: compact ? mobilePanel === 'inspector' : !prefs.inspector.collapsed,
  };
  const widths: PanelWidths = {
    library: !compact && visible.library ? prefs.library.width : 0,
    inspector: !compact && visible.inspector ? prefs.inspector.width : 0,
  };
  const tracks = compact ? 0 : (Number(visible.library) + Number(visible.inspector)) * PANEL_SEPARATOR_WIDTH;
  const minimum = {
    library: widths.library ? PANEL_MIN_WIDTH.library : 0,
    inspector: widths.inspector ? PANEL_MIN_WIDTH.inspector : 0,
  };
  const available = viewport - MIN_CANVAS_WIDTH - tracks;
  if (!compact && widths.library + widths.inspector > available) {
    const room = available - minimum.library - minimum.inspector;
    const extra = widths.library + widths.inspector - minimum.library - minimum.inspector;
    const fraction = extra > 0 ? Math.max(0, room / extra) : 0;
    widths.library = minimum.library + Math.floor((widths.library - minimum.library) * fraction);
    widths.inspector = minimum.inspector + Math.floor((widths.inspector - minimum.inspector) * fraction);
  }
  const limits = (id: PanelId, other: PanelId): PanelLimits => ({
    min: PANEL_MIN_WIDTH[id],
    max: compact
      ? PANEL_MAX_WIDTH[id]
      : Math.min(
          PANEL_MAX_WIDTH[id],
          Math.max(
            PANEL_MIN_WIDTH[id],
            viewport - MIN_CANVAS_WIDTH - widths[other] - (1 + Number(visible[other])) * PANEL_SEPARATOR_WIDTH,
          ),
        ),
  });
  return {
    compact,
    widths,
    visible,
    limits: { library: limits('library', 'inspector'), inspector: limits('inspector', 'library') },
    canvasWidth: viewport - widths.library - widths.inspector - tracks,
  };
}

export function resizePanel(
  preferences: PanelPreferences,
  id: PanelId,
  requested: number,
  viewportWidth: number,
): PanelPreferences {
  const next = normalizePanelPreferences(preferences);
  const layout = panelLayout(next, viewportWidth);
  if (layout.compact || next[id].collapsed) return next;
  const other = id === 'library' ? 'inspector' : 'library';
  if (!next[other].collapsed) next[other].width = layout.widths[other];
  const width = Number.isFinite(requested) ? requested : layout.widths[id];
  const { min, max } = layout.limits[id];
  next[id].width = Math.round(Math.max(min, Math.min(max, width)));
  return next;
}
