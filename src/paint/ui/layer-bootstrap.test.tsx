import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { createStore } from 'zustand/vanilla';
import { layerBlends } from '../../../public/paint/modules/layer-commands.js';
import { InitialLayerActions, LayerActionButtons } from './LayerActionButtons';
import { LayerFields } from './LayerProperties';
import { layerCommands, layerState, withoutOwner } from './layer-bootstrap-fixture';
import type { LayerControlsPort } from './layer-controls-types';

describe('live layer actions', () => {
  let body: HTMLElement;
  let html: string;
  let initial: string;
  beforeEach(() => {
    initial = renderToStaticMarkup(<InitialLayerActions />);
    const store = createStore(() => layerState);
    const port: LayerControlsPort = {
      commands: layerCommands,
      getState: store.getState,
      subscribe: store.subscribe,
    };
    html = renderToStaticMarkup(<LayerActionButtons port={port} store={store} />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('share labels, icons and initial availability with the startup shell', () => {
    expect(html.match(/data-paint-react=""/g)).toHaveLength(7);
    expect(withoutOwner(html)).toBe(initial);
    expect(html.match(/disabled=""/g)).toHaveLength(4);
  });
});

describe('layer blend and opacity fields before mount', () => {
  let body: HTMLElement;
  let html: string;
  let live: string;
  beforeEach(() => {
    live = renderToStaticMarkup(<LayerFields commands={layerCommands} />);
    html = renderToStaticMarkup(<LayerFields />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('share their markup with the live fields without React ownership', () => {
    expect(live.match(/data-paint-react=""/g)).toHaveLength(2);
    expect(withoutOwner(live)).toBe(html);
    expect(html).toContain('100%');
    expect(html.match(/<option /g)).toHaveLength(layerBlends.length);
  });
});
