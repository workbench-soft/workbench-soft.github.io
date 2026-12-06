import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import type { ShareSource } from './share-source-types';

export type SharedReplacementCheckpoint = Readonly<{ id: string; epoch: number; revision: number }>;
export type SharedRoomReplacementPort = {
  checkpoint: () => SharedReplacementCheckpoint | null;
  replace: (source: ShareSource, checkpoint: SharedReplacementCheckpoint) => Promise<void>;
  cancel: (checkpoint: SharedReplacementCheckpoint) => void;
};
export function registerSharedRoomReplacement(target: EventTarget, port: SharedRoomReplacementPort) {
  return registerPaintPort(target, 'shared-room-replacement', port);
}
