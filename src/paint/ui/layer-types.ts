export type LayerRowState = {
  id: number;
  name: string;
  visible: boolean;
  locked: boolean;
  canvas: HTMLCanvasElement;
  active: boolean;
  version: number;
};

export type LayerListState = { rows: LayerRowState[]; activeId: number | null };

export type LayerActions = {
  busy: () => boolean;
  select: (id: number) => void;
  rename: (id: number) => void;
  toggle: (id: number, property: 'visible' | 'locked') => void;
  move: (from: number, to: number) => void;
};

export type LayerPort = {
  claimReact?: () => void;
  actions: LayerActions;
  getState: () => LayerListState;
  subscribe: (listener: (state: LayerListState) => void) => () => unknown;
};
