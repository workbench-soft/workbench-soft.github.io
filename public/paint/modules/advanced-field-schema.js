/** @typedef {{id: string, kind: 'select' | 'checkbox' | 'textarea' | 'text' | 'number' | 'color', initial: string | boolean, options: {value: string, label: string}[], list?: string, describedBy?: string, placeholder?: string, rows?: number, min?: string, max?: string, step?: string, required?: boolean}} AdvancedField */

/** @returns {AdvancedField} */
function field(id, kind, initial, extra = {}) {
  return { id, kind, initial, options: [], ...extra };
}

const options = (pairs) => pairs.map(([value, label]) => ({ value, label }));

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

export const advancedFieldById = Object.fromEntries(advancedFields.map((item) => [item.id, item]));

export function initialAdvancedState() {
  return Object.fromEntries(
    advancedFields.map(({ id, initial, max }) => [id, { value: initial, disabled: false, max }]),
  );
}
