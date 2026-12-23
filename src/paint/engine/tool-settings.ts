import type { ToolSettingsState } from '../ui/tool-settings-types';

export const rangeSettings = [
  { id: 'size', label: 'Size', min: 1, max: 200, initial: 16, suffix: ' px' },
  { id: 'opacity', label: 'Opacity', min: 1, max: 100, initial: 100, suffix: '%' },
  { id: 'brushFeather', label: 'Feather', min: 0, max: 100, initial: 0, suffix: '%' },
  { id: 'feather', label: 'Feather', min: 0, max: 100, initial: 50, suffix: '%' },
  { id: 'strength', label: 'Strength', min: 0, max: 100, initial: 50, suffix: '%' },
  { id: 'tolerance', label: 'Tolerance', min: 0, max: 255, initial: 32, suffix: '' },
  { id: 'inpaintFeather', label: 'Edge feather', min: 0, max: 64, initial: 8, suffix: ' px' },
];

export const colorSetting = { id: 'color', label: 'Color', initial: '#20232a' };
export const toggleSettings = [
  { id: 'contiguous', label: 'Contiguous', initial: true },
  { id: 'filled', label: 'Fill shape', initial: false },
  { id: 'aligned', label: 'Aligned', initial: false },
];

export function normalizeRange(setting: (typeof rangeSettings)[number], input: unknown) {
  const value = typeof input === 'number' ? input : Number(input);
  if (input === null || input === '' || !Number.isFinite(value)) return setting.initial;
  return Math.max(setting.min, Math.min(setting.max, Math.round(value)));
}

export function initialToolState(): ToolSettingsState {
  return Object.fromEntries(
    [...rangeSettings, colorSetting, ...toggleSettings].map(({ id, initial }) => [
      id,
      typeof initial === 'boolean' ? initial : String(initial),
    ]),
  );
}
