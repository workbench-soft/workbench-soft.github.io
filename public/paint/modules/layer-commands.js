// Canonical blend options are shared by the engine, project decoder and React fields.
export const layerBlends = [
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

export function bindNativeLayerControls($, commands) {
  for (const [id, run] of Object.entries(commands.actions)) $(id).onclick = () => run();
  const blend = $('layerBlend');
  const opacity = $('layerOpacity');
  blend.onchange = () => commands.setBlend(blend.value);
  opacity.oninput = () => commands.setOpacity(Number(opacity.value));
  opacity.onchange = commands.commitOpacity;
  opacity.onblur = commands.commitOpacity;
}
