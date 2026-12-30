import { registerPlugin } from '@capacitor/core';
export type State = {
  id: string;
  version: string;
  bytes: number;
  total: number;
  size: number;
  status: number;
  wifi: boolean;
  mobile: boolean;
};
type Api = {
  state: () => Promise<State>;
  start: (data: { version: string; size: number; mobile: boolean }) => Promise<void>;
  cancel: (data: { id: string }) => Promise<void>;
  install: (data: { id: string }) => Promise<void>;
};
export const bridge = registerPlugin<Api>('KineticUpdate');
