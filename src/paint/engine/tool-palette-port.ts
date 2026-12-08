import { registerPaintPort } from './paint-port-registry.js';
import type { ToolPalettePort, ToolPaletteState } from '../ui/tool-palette-types';

export function publishToolPalette(
  target: EventTarget,
  commands: ToolPalettePort['commands'],
  active: string,
  releaseNative = () => {},
) {
  let state = { active, sampling: false };
  const listeners = new Set<(state: ToolPaletteState) => void>();
  let reactOwned = false;
  const port = {
    commands,
    claimReact() {
      if (reactOwned) return;
      reactOwned = true;
      releaseNative();
    },
    getState: () => state,
    subscribe(listener: (state: ToolPaletteState) => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  const unregister = registerPaintPort(target, 'tool-palette', port);
  return {
    isReactOwned: () => reactOwned,
    update(active: string, sampling: boolean) {
      if (state.active === active && state.sampling === sampling) return;
      state = { active, sampling };
      for (const listener of listeners) listener(state);
    },
    destroy() {
      unregister();
      listeners.clear();
    },
  };
}
