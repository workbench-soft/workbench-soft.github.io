export type LayerControlsState = {
  blend: string;
  opacity: number;
  canEditProperties?: boolean;
  canAdd?: boolean;
  canDuplicate?: boolean;
  canRename?: boolean;
  canDelete: boolean;
  canMerge: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
};

export type LayerActionId =
  | 'layerAdd'
  | 'layerDuplicate'
  | 'layerRename'
  | 'layerDelete'
  | 'layerMerge'
  | 'layerUp'
  | 'layerDown';

export type LayerControlsPort = {
  claimReact?: () => void;
  commands: {
    actions: Record<LayerActionId, () => void>;
    setBlend: (blend: string) => void;
    setOpacity: (percent: number) => void;
    commitOpacity: () => void;
    openLayerFile: (file: File) => void;
    openProjectFile: (file: File) => void;
    blends: { value: string; label: string }[];
  };
  getState: () => LayerControlsState;
  subscribe: (listener: (state: LayerControlsState) => void) => () => unknown;
};
