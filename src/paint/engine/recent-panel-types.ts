import type { RecentDialogPort } from '../ui/recent-dialog-types.js';
import type { RecentAction, RecentEntry, RecoveryView } from '../ui/recent-projects-types.js';

export type RecentDialogOptions = {
  dialog: HTMLDialogElement | null;
  trigger: HTMLElement | null;
  close: HTMLElement | null;
  canDismiss: () => boolean;
  onShow: () => void;
  subscribe?: RecentDialogPort['subscribe'];
};
export type NativeRecentOptions = {
  list: HTMLElement | null;
  more: HTMLButtonElement | null;
  close: HTMLElement | null;
  message: HTMLElement | null;
  runAction: RecentAction;
  expand: () => void;
  canDismiss: () => boolean;
};
export type RecentPanelOptions = Pick<RecentDialogOptions, 'dialog' | 'close'> & {
  trigger: HTMLElement;
  list: HTMLElement | null;
  more: HTMLButtonElement | null;
  message: HTMLElement | null;
  recovery: RecoveryView;
  load: () => RecentEntry[] | Promise<RecentEntry[]>;
  onOpen: (id: string) => boolean | undefined | Promise<boolean | undefined>;
  onRemove: (id: string) => boolean | Promise<boolean>;
  onError: (error: unknown) => void;
};
