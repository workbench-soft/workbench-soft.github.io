const tools = {
  smudge: ['Smudge', 'Smudge: drag to blend nearby colors'],
  spotHealing: ['Spot healing', 'Spot healing: tap or brush over a small blemish'],
  healing: ['Healing brush', 'Healing brush: Alt/Option + click a source, then paint'],
  smoothing: ['Smoothing', 'Skin smoothing: drag to soften fine texture'],
  dodge: ['Dodge', 'Dodge: drag to lighten'],
  burn: ['Burn', 'Burn: drag to darken'],
} as const;
export type RetouchTool = keyof typeof tools;
export type RetouchCopy = { group: string; strength: string; tools: Record<RetouchTool, readonly [string, string]> };
export const en: RetouchCopy = { group: 'Retouch', strength: 'Strength', tools };
