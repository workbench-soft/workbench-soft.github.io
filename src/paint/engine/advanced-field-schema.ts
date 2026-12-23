import type { AdvancedField, AdvancedSettingsState } from '../ui/advanced-settings-types';
import type { AdvancedSettingKey, AdvancedValues } from '../editor/setting-types';

type FieldSchema = AdvancedField & { initial: string | boolean };

function field<K extends AdvancedSettingKey>(
  id: K,
  kind: AdvancedField['kind'],
  initial: AdvancedValues[K],
  extra: Partial<AdvancedField> = {},
): FieldSchema {
  return { id, kind, initial, options: [], ...extra };
}

const options = (pairs: [string, string][]) => pairs.map(([value, label]) => ({ value, label }));

export const advancedFields = [
  field('textContent', 'textarea', '', { rows: 3, placeholder: 'Type your text, then click the image' }),
  field('textFont', 'text', 'sans-serif', { list: 'textFonts' }),
  field('textBold', 'checkbox', false),
  field('textItalic', 'checkbox', false),
  field('selectionMode', 'select', 'replace', {
    options: options([
      ['replace', 'Replace'],
      ['add', 'Add'],
      ['subtract', 'Subtract'],
    ]),
  }),
  field('selectionFeather', 'number', '0', { min: '0', max: '64', step: '1' }),
  field('inpaintMaskMode', 'select', 'add', {
    options: options([
      ['add', 'Add to mask'],
      ['subtract', 'Erase from mask'],
      ['move', 'Move mask'],
    ]),
  }),
  // The panel shows each value in the person's language, through retouch-copy.
  field('retouchTone', 'select', 'all', {
    options: ['all', 'shadows', 'midtones', 'highlights'].map((value) => ({ value, label: value })),
  }),
  field('moveAutoSelect', 'checkbox', true),
  field('smartMethod', 'select', 'fast', {
    describedBy: 'smartHelp',
    options: options([
      ['fast', 'Fast (text, logos, illustrations)'],
      ['ai', 'AI (complex photos)'],
    ]),
  }),
  field('snapEnabled', 'checkbox', true),
  field('rulersEnabled', 'checkbox', true),
  field('guidesEnabled', 'checkbox', true),
  field('snapMargin', 'number', '16', { min: '0', max: '10000' }),
  field('guideAxis', 'select', 'x', {
    options: options([
      ['x', 'Vertical (X)'],
      ['y', 'Horizontal (Y)'],
    ]),
  }),
  field('guidePosition', 'number', '100', { min: '0', step: '1' }),
  field('smartX', 'number', '0', { min: '0', step: '1', required: true }),
  field('smartY', 'number', '0', { min: '0', step: '1', required: true }),
  field('liftFill', 'checkbox', false),
  field('liftColor', 'color', '#000000'),
];

// Only the panel reads this map, so the startup bundle drops it.
export const advancedFieldById = /* @__PURE__ */ Object.fromEntries(
  /* @__PURE__ */ advancedFields.map((item) => [item.id, item]),
);

export function initialAdvancedState(): AdvancedSettingsState {
  return Object.fromEntries(
    advancedFields.map(({ id, initial, max }) => [id, { value: initial, disabled: false, max }]),
  );
}
