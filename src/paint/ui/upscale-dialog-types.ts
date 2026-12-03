export type UpscaleActions = Record<
  'downloadAll' | 'cancelDownload' | 'persist' | 'deleteRuntime' | 'close' | 'compare' | 'save' | 'use' | 'start',
  () => void | Promise<void>
> & {
  setOption: (key: UpscaleOption, value: string | boolean) => void;
};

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

export type UpscaleOption = 'model' | 'factor' | 'resolution' | 'maximum' | 'half';

export type UpscaleSettingsState = {
  model: string;
  factor: string;
  resolution: string;
  maximum: string;
  half: boolean;
  seedVisible: boolean;
  seedAvailable: boolean;
  seedReason: string;
  busy: boolean;
  running: boolean;
  valid: boolean;
  startDisabled: boolean;
};

export type UpscaleSettingsView = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => UpscaleSettingsState;
};

export type UpscaleResultState = {
  result: HTMLCanvasElement | null;
  original: HTMLCanvasElement | null;
  showingOriginal: boolean;
  canUse: boolean;
};

export type UpscaleResultView = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => UpscaleResultState;
};

export type UpscaleDialogPort = {
  register: (show: (open: boolean) => void) => boolean;
  cancel: () => void;
  actions: UpscaleActions;
  modelView: UpscaleModelView;
  feedback: UpscaleFeedbackView;
  settings: UpscaleSettingsView;
  result: UpscaleResultView;
};
