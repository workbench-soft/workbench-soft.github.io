import { vi } from 'vitest';
import { layerBlends } from '../../../public/paint/modules/layer-commands.js';
import type { LayerControlsPort, LayerControlsState } from './layer-controls-types';

export const layerState: LayerControlsState = {
  blend: 'source-over',
  opacity: 100,
  canDelete: false,
  canMerge: false,
  canMoveUp: false,
  canMoveDown: false,
};

export const layerCommands: LayerControlsPort['commands'] = {
  actions: {
    layerAdd: vi.fn(),
    layerDuplicate: vi.fn(),
    layerRename: vi.fn(),
    layerDelete: vi.fn(),
    layerMerge: vi.fn(),
    layerUp: vi.fn(),
    layerDown: vi.fn(),
  },
  setBlend: vi.fn(),
  setOpacity: vi.fn(),
  commitOpacity: vi.fn(),
  openLayerFile: vi.fn(),
  openProjectFile: vi.fn(),
  blends: layerBlends,
};

export const withoutOwner = (html: string) => html.replaceAll(' data-paint-react=""', '');
