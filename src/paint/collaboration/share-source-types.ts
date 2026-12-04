import type { BlendMode } from './layer-metadata';
import type { SharePreview } from './shared-room-types';

export type ShareSource = {
  width: number;
  height: number;
  layers: {
    name: string;
    visible: boolean;
    locked: boolean;
    opacity: number;
    blend: BlendMode;
    pixels: Uint8ClampedArray;
  }[];
};
export type ShareSourcePort = {
  preview: () => SharePreview;
  capture: (previewId: string) => ShareSource;
};
