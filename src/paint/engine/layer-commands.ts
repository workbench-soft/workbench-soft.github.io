import type { EditorElementLookup } from '../editor/dom-elements.js';
import type { LayerActionId, LayerControlsPort } from '../ui/layer-controls-types';
import type { BlendMode } from '../collaboration/layer-metadata';

type NativeEvent = 'onclick' | 'onchange' | 'oninput' | 'onblur';
type Commands = Omit<LayerControlsPort['commands'], 'blends' | 'actions'> & {
  actions: Partial<LayerControlsPort['commands']['actions']>;
};

// Canonical blend options are shared by the engine, project decoder and React fields.
export const layerBlends: { value: BlendMode; label: string }[] = [
  { value: 'source-over', label: 'Normal' },
  { value: 'multiply', label: 'Multiply' },
  { value: 'screen', label: 'Screen' },
  { value: 'overlay', label: 'Overlay' },
  { value: 'darken', label: 'Darken' },
  { value: 'lighten', label: 'Lighten' },
  { value: 'color-dodge', label: 'Color dodge' },
  { value: 'color-burn', label: 'Color burn' },
  { value: 'hard-light', label: 'Hard light' },
  { value: 'soft-light', label: 'Soft light' },
  { value: 'difference', label: 'Difference' },
  { value: 'exclusion', label: 'Exclusion' },
  { value: 'hue', label: 'Hue' },
  { value: 'saturation', label: 'Saturation' },
  { value: 'color', label: 'Color' },
  { value: 'luminosity', label: 'Luminosity' },
];

export function bindNativeLayerControls($: EditorElementLookup, commands: Commands) {
  const stops: (() => void)[] = [];
  function bind(node: HTMLElement, event: NativeEvent, run: () => void) {
    node[event] = run;
    stops.push(() => {
      if (node[event] === run) node[event] = null;
    });
  }
  for (const [id, run] of Object.entries(commands.actions)) bind($(id as LayerActionId)!, 'onclick', () => run());
  const blend = $('layerBlend')!;
  const opacity = $('layerOpacity')!;
  bind(blend, 'onchange', () => commands.setBlend(blend.value));
  bind(opacity, 'oninput', () => commands.setOpacity(Number(opacity.value)));
  bind(opacity, 'onchange', commands.commitOpacity);
  bind(opacity, 'onblur', commands.commitOpacity);
  const layerFile = $('layerFile')!;
  const projectFile = $('projectFile')!;
  bind(layerFile, 'onchange', () => {
    const file = layerFile.files![0];
    layerFile.value = '';
    if (file) commands.openLayerFile(file);
  });
  bind(projectFile, 'onchange', () => {
    const file = projectFile.files![0];
    projectFile.value = '';
    if (file) commands.openProjectFile(file);
  });
  return () => {
    for (const stop of stops.splice(0)) stop();
  };
}
