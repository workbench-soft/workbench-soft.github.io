export type UpscaleDialogPort = {
  register: (show: (open: boolean) => void) => boolean;
  cancel: () => void;
};
