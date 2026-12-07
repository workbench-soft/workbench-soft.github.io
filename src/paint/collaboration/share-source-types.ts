import type { LayerColorCorrection } from '../engine/color-correction-layer';
import type { CorrectionStack } from '../engine/color-correction-stack';
import type { BlendMode } from './layer-metadata';
import type { SharePreview } from './shared-room-types';
import type { LayerObject, OriginalRaster } from './document-v2-types';

export type ShareSourceObject = Omit<LayerObject, 'originalRaster'> & {
  originalRaster?: Omit<OriginalRaster, 'asset'> & { pixels: Uint8ClampedArray };
};

export type ShareSource = {
  width: number;
  height: number;
  compositionCorrection?: CorrectionStack;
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
    colorCorrection?: LayerColorCorrection;
  }[];
};
export type ShareSourcePort = {
  preview: (version?: 3) => SharePreview | Promise<SharePreview>;
  capture: (previewId: string, version?: 3) => ShareSource;
  captureCurrent?: () => ShareSource | Promise<ShareSource>;
  hold?: (recovery?: boolean) => () => void;
};
