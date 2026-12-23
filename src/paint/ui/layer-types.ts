export type LayerRowState = {
  id: number;
  name: string;
  visible: boolean;
  locked: boolean;
  canvas: HTMLCanvasElement;
  active: boolean;
  version: number;
  editable?: boolean;
};

export type LayerListState = { rows: LayerRowState[]; activeId: number | null };

export type LayerActions = {
  busy: () => boolean;
  editable?: () => boolean;
  select: (id: number) => void;
  rename: (id: number) => void;
  toggle: (id: number, property: 'visible' | 'locked') => void;
  move: (from: number, to: number) => void;
};

export type RenameLayerRequest = { name: string; complete: (name: string) => void };

export type LayerPort = {
  claimReact?: () => void;
  actions: LayerActions;
  getState: () => LayerListState;
  subscribe: (listener: (state: LayerListState) => void) => () => unknown;
};
