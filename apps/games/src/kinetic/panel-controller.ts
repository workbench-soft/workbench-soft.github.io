import { panelLayout } from './panel-layout.ts';
import { toggleDesktopPanel, toggleMobilePanel, type PanelId, type PanelPreferences } from './panel-model.ts';
import { readPanelPreferences, savePanelPreferences } from './panel-preferences.ts';

export class PanelController {
  preferences: PanelPreferences;
  width = 1280;
  windowHeight = Infinity;
  height: number | null = null;
  top = 0;
  mobilePanel: PanelId | null = null;
  resizing: PanelId | null = null;
  swiping: PanelId | null = null;
  offset = 0;
  constructor(
    public changed: () => void,
    private storage?: Storage,
    focused = false,
  ) {
    this.preferences = readPanelPreferences(storage, focused);
  }
  get model() {
    return {
      ...panelLayout(this.preferences, this.width, this.mobilePanel, this.windowHeight),
      mobilePanel: this.mobilePanel,
      height: this.height,
      top: this.top,
      resizing: this.resizing,
      swiping: this.swiping,
      offset: this.offset,
    };
  }
  update(persist = false) {
    if (persist) savePanelPreferences(this.preferences, this.storage);
    this.changed();
  }
  toggle(id: PanelId) {
    if (this.model.compact) this.mobilePanel = toggleMobilePanel(this.mobilePanel, id);
    else this.preferences = toggleDesktopPanel(this.preferences, id);
    this.update(!this.model.compact);
  }
  show(id: PanelId) {
    if (this.model.compact) this.mobilePanel = id;
    else this.preferences = { ...this.preferences, [id]: { ...this.preferences[id], collapsed: false } };
    this.update(!this.model.compact);
  }
  close(id: PanelId) {
    if (this.model.compact) this.mobilePanel = null;
    else this.preferences = { ...this.preferences, [id]: { ...this.preferences[id], collapsed: true } };
    this.offset = 0;
    this.swiping = null;
    this.update(!this.model.compact);
  }
}
