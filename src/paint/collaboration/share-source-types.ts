import type { BlendMode } from './layer-metadata';
import type { SharePreview } from './shared-room-types';
import type { LayerObject, OriginalRaster } from './document-v2-types';

export type ShareSourceObject = Omit<LayerObject, 'originalRaster'> & {
  originalRaster?: Omit<OriginalRaster, 'asset'> & { pixels: Uint8ClampedArray };
};

export type ShareSource = {
  width: number;
  height: number;
  layers: {
    id?: string;
    order?: number;
    name: string;
    visible: boolean;
    locked: boolean;
    opacity: number;
    blend: BlendMode;
    pixels: Uint8ClampedArray;
    object?: ShareSourceObject | null;
  }[];
};
export type ShareSourcePort = {
  preview: () => SharePreview;
  capture: (previewId: string) => ShareSource;
  captureCurrent?: () => ShareSource;
  hold?: (recovery?: boolean) => () => void;
};
