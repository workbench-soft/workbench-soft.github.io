export const retouchToolNames: Record<string, string> = {
  smudge: 'Smudge', spotHealing: 'Spot healing', healing: 'Healing brush',
  smoothing: 'Skin smoothing', dodge: 'Dodge', burn: 'Burn',
};
export const retouchToolShortcuts: Record<string, string> = {
  s: 'smudge', j: 'spotHealing', y: 'healing', u: 'smoothing', d: 'dodge', f: 'burn',
};
export const retouchToolGuides: Record<string, string> = {
  smudge: 'Drag to smear colors already on the active layer. Size, strength and feather control the mix.',
  spotHealing: 'Tap or drag over small blemishes. Nearby texture is sampled locally; no anchor or prompt is needed.',
  healing: 'Alt/Option + click or select Set source, then drag over wrinkles. Texture is matched to destination lighting.',
  smoothing: 'Drag gently to even skin while preserving edges and texture. Lower Strength for subtle results.',
  dodge: 'Drag to brighten local pixels. Use a soft brush and low Strength for subtle light shaping.',
  burn: 'Drag to darken local pixels. Use a soft brush and low Strength for subtle shadow shaping.',
};
export const retouchToolStatus: Record<string, string> = {
  smudge: 'Drag to mix the colors already on the active layer.',
  spotHealing: 'Tap or drag over a small blemish to remove it.',
  healing: 'Set a source with Alt/Option + click or Set source, then paint over the area to heal.',
  smoothing: 'Drag gently to even skin. Use low Strength to preserve natural texture.',
  dodge: 'Drag to brighten local pixels.',
  burn: 'Drag to darken local pixels.',
};

export function toolSourceMessage(tool: string, sampling: boolean, source: { x: number; y: number } | null) {
  const name = tool === 'healing' ? 'healing source' : 'clone source';
  const action = tool === 'healing' ? 'heal' : 'clone';
  return sampling ? 'Sampling mode · click to set the ' + name : source ? 'Source set · drag to ' + action + ', or sample again' : 'No ' + name + ' yet · sample a point first';
}
