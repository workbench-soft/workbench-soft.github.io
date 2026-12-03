import type { RecentRowsPort } from './recent-projects-types';

export type RecentDialogPort = {
  register: (show: (open: boolean) => void) => boolean;
  getTrigger: () => HTMLElement;
  rows: RecentRowsPort;
  requestClose: () => void;
  canDismiss: () => boolean;
  subscribe: (listener: () => void) => () => void;
};
