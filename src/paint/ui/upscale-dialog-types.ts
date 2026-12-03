export type UpscaleActions = Record<
  | 'options'
  | 'downloadAll'
  | 'cancelDownload'
  | 'persist'
  | 'deleteRuntime'
  | 'close'
  | 'compare'
  | 'save'
  | 'use'
  | 'start',
  () => void | Promise<void>
>;

export type UpscaleDialogPort = {
  register: (show: (open: boolean) => void) => boolean;
  cancel: () => void;
  actions: UpscaleActions;
};
