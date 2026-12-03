export type InpaintMode = { mode: 'modal' } | { mode: 'floating'; anchor: { x: number; y: number } };
export type InpaintActions = {
  updateMode: () => void;
  cancel: () => void;
  generate: () => Promise<void>;
};
export type InpaintDialogPort = {
  register: (show: (state: InpaintMode | null) => void) => boolean;
  cancel: () => void;
  actions: InpaintActions;
};
