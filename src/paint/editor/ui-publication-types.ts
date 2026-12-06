import type { LayerControlsState } from '../ui/layer-controls-types';
import type { ViewportState } from '../ui/viewport-types';
import type { Layer } from './types';

type NativeOwnership = { isReactOwned(): boolean };
type ManagedPublication = NativeOwnership & { destroy(): void };

export type FilePublication = ManagedPublication & {
  setHistory(canUndo: boolean, canRedo: boolean): void;
};
export type ViewportPublication = ManagedPublication & {
  setView(zoom: number, wheelMode: ViewportState['wheelMode']): void;
};
export type LayerControlsPublication = ManagedPublication & {
  update(state: LayerControlsState): void;
};
export type ToolPalettePublication = ManagedPublication & {
  update(active: string, sampling: boolean): void;
};
export type LayerPublication = NativeOwnership & {
  update(layers: readonly Layer[], activeId: number, refreshActive: boolean, editable: boolean): void;
};
export type EditorExport = { open(): void; isOpen(): boolean; isBusy(): boolean };
