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

export type UpscaleModelRow = { id: string; label: string; downloaded: boolean };

export type UpscaleModelState = {
  rows: UpscaleModelRow[];
  info: string;
  busy: boolean;
  persistDisabled: boolean;
  runtimeDisabled: boolean;
  downloading: boolean;
  downloadProgress: number | null;
  downloadStatus: string;
};

export type UpscaleModelView = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => UpscaleModelState;
  activate: (row: UpscaleModelRow) => void;
};

export type UpscaleFeedbackState = {
  dimensions: string;
  status: string;
  running: boolean;
  progress: number | null;
};

export type UpscaleFeedbackView = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => UpscaleFeedbackState;
};

export type UpscaleDialogPort = {
  register: (show: (open: boolean) => void) => boolean;
  cancel: () => void;
  actions: UpscaleActions;
  modelView: UpscaleModelView;
  feedback: UpscaleFeedbackView;
};
