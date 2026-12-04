import type {
  UpscaleActions,
  UpscaleDialogPort,
  UpscaleFeedbackState,
  UpscaleFeedbackView,
  UpscaleModelState,
  UpscaleModelView,
  UpscaleOption,
  UpscaleSettingsState,
  UpscaleSettingsView,
} from '../ui/upscale-dialog-types';
export type EditorUpscaleFeedback = UpscaleFeedbackView & {
  update(patch: Partial<UpscaleFeedbackState>): void;
};
export type EditorUpscaleSettings = UpscaleSettingsView & {
  update(patch: Partial<UpscaleSettingsState>): boolean;
  setField(key: UpscaleOption, value: string | boolean): boolean;
};
export type EditorModelView = Omit<UpscaleModelView, 'activate'> & {
  update(patch: Partial<UpscaleModelState>): void;
};
export type EditorUpscaleDialog = {
  isReactOwned(): boolean;
  readonly open: boolean;
  showModal(): void;
  close(): void;
  publish(
    target: Document,
    cancel: () => void,
    actions: UpscaleActions,
    models: UpscaleModelView,
    feedback: UpscaleFeedbackView,
    settings: UpscaleSettingsView,
    result: UpscaleDialogPort['result'],
    release?: () => void,
  ): void;
};
