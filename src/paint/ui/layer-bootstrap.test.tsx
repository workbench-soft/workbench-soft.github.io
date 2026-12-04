import { renderToStaticMarkup } from 'react-dom/server';
import { createStore } from 'zustand/vanilla';
import { describe, expect, it, vi } from 'vitest';
import { layerBlends } from '../../../public/paint/modules/layer-commands.js';
import { InitialLayerActions, LayerActionButtons } from './LayerActionButtons';
import { LayerFields } from './LayerProperties';
import type { LayerControlsPort, LayerControlsState } from './layer-controls-types';
import { renderDocument } from '../accessibility-fixture';

const state: LayerControlsState = {
  blend: 'source-over',
  opacity: 100,
  canDelete: false,
  canMerge: false,
  canMoveUp: false,
  canMoveDown: false,
};
const commands: LayerControlsPort['commands'] = {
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
const withoutOwner = (html: string) => html.replaceAll(' data-paint-react=""', '');

describe('Paint initial layer controls', () => {
  it('is accessible', async () => {
    const initial = renderDocument(
      renderToStaticMarkup(
        <>
          <InitialLayerActions />
          <LayerFields />
        </>,
      ),
    );
    await expect(initial.body).toBeAccessible();
    const store = createStore(() => state);
    const port: LayerControlsPort = { commands, getState: store.getState, subscribe: store.subscribe };
    const live = renderDocument(
      renderToStaticMarkup(
        <>
          <LayerActionButtons port={port} store={store} />
          <LayerFields commands={commands} />
        </>,
      ),
    );
    await expect(live.body).toBeAccessible();
  });

  it('shares action labels, icons and initial availability with the live root', () => {
    const store = createStore(() => state);
    const port: LayerControlsPort = { commands, getState: store.getState, subscribe: store.subscribe };
    const live = renderToStaticMarkup(<LayerActionButtons port={port} store={store} />);
    expect(live.match(/data-paint-react=""/g)).toHaveLength(7);
    expect(withoutOwner(live)).toBe(renderToStaticMarkup(<InitialLayerActions />));
    expect(live.match(/disabled=""/g)).toHaveLength(4);
  });

  it('shares blend options and opacity markup without attaching React ownership before mount', () => {
    const initial = renderToStaticMarkup(<LayerFields />);
    const live = renderToStaticMarkup(<LayerFields commands={commands} />);
    expect(live.match(/data-paint-react=""/g)).toHaveLength(2);
    expect(withoutOwner(live)).toBe(initial);
    expect(initial).toContain('100%');
    expect(initial.match(/<option /g)).toHaveLength(layerBlends.length);
  });
});
