import { requestPaintView } from './paint-port-registry.js';
import type { EditorForm, EditorFormRequest, FormField } from '../ui/editor-form-types';

type TypedForm<K extends string> = Omit<EditorForm, 'fields'> & { fields: (FormField & { id: K })[] };
type TextFormSource = { value: string; font: string; size: number };

export function canvasForm(maxPixels: number): TypedForm<'width' | 'height'> {
  return {
    title: 'New image',
    description: 'Choose the canvas size in pixels.',
    submitLabel: 'Create image',
    fields: [
      { id: 'width', label: 'Canvas width (px)', type: 'number', value: '960', min: 1, max: 8192 },
      { id: 'height', label: 'Canvas height (px)', type: 'number', value: '600', min: 1, max: 8192 },
    ],
    validate(values) {
      const w = Number(values.width);
      const h = Number(values.height);
      return Number.isInteger(w) &&
        Number.isInteger(h) &&
        w > 0 &&
        h > 0 &&
        w <= 8192 &&
        h <= 8192 &&
        w * h <= maxPixels
        ? ''
        : 'Enter a valid size, up to 8 megapixels.';
    },
  };
}

export function textForm(previous: TextFormSource): TypedForm<'value' | 'font' | 'size'> {
  return {
    title: 'Edit text layer',
    description: 'Change the editable text, font family and size.',
    submitLabel: 'Apply text',
    fields: [
      { id: 'value', label: 'Text', type: 'textarea', value: previous.value, maxLength: 4000 },
      { id: 'font', label: 'Font family', type: 'text', value: previous.font, maxLength: 200 },
      {
        id: 'size',
        label: 'Font size (px)',
        type: 'number',
        value: String(previous.size),
        min: 1,
        max: 2048,
        step: 'any',
      },
    ],
    validate(values) {
      const size = Number(values.size);
      return values.value.trim() &&
        values.value.length <= 4000 &&
        values.font.length <= 200 &&
        Number.isFinite(size) &&
        size > 0 &&
        size <= 2048
        ? ''
        : 'Enter text and a valid font size.';
    },
  };
}

// Local static launcher still uses the native prompts; the published UI claims this request.
export function requestEditorForm<K extends string>(
  target: EventTarget,
  form: TypedForm<K>,
  fallback: (label: string, value: string) => string | null = (label, value) => prompt(label, value),
): Promise<Record<K, string> | null> {
  return new Promise((complete) => {
    if (requestPaintView(target, 'editor-form', { form, complete } as EditorFormRequest)) return;
    const values = {} as Record<K, string>;
    for (const field of form.fields) {
      const value = fallback(field.label, field.value);
      if (value === null) return complete(null);
      values[field.id] = value;
    }
    complete(values);
  });
}
