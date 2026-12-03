export type RecentDialogPort = {
  register: (show: (open: boolean) => void) => boolean;
  requestClose: () => void;
  canDismiss: () => boolean;
};
