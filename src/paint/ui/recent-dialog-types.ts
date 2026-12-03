import type { RecentRowsPort } from './recent-projects-types';

export type RecentDialogPort = {
  register: (show: (open: boolean) => void) => boolean;
  rows: RecentRowsPort;
  requestClose: () => void;
  canDismiss: () => boolean;
  subscribe: (listener: () => void) => () => void;
};
