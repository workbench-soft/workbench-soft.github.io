import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import type { EditorFormRequest } from './editor-form-types';
import { describe, expect, it, vi } from 'vitest';
import { canvasForm, requestEditorForm, textForm } from '../../../public/paint/modules/editor-forms.js';

describe('Paint editor forms', () => {
  it('validates canvas and text limits', () => {
    const canvas = canvasForm(8_000_000);
    expect(canvas.validate({ width: '1920', height: '1080' })).toBe('');
    expect(canvas.validate({ width: '4000', height: '4000' })).not.toBe('');
    expect(canvas.validate({ width: '0', height: '100' })).not.toBe('');
    expect(canvas.validate({ width: '1.5', height: '100' })).not.toBe('');
    const text = textForm({ value: 'Hello', font: 'serif', size: 48 });
    expect(text.validate({ value: 'Hello', font: '', size: '48' })).toBe('');
    expect(text.validate({ value: ' ', font: 'serif', size: '48' })).not.toBe('');
    expect(text.validate({ value: 'Hello', font: 'serif', size: '0' })).not.toBe('');
  });

  it('resolves the claimed form and preserves native fallback cancellation', async () => {
    const target = new EventTarget();
    const fallback = vi.fn(() => null);
    const form = canvasForm(8_000_000);
    expect(await requestEditorForm(target, form, fallback)).toBeNull();
    const unregister = registerPaintPort(target, 'editor-form', (request: EditorFormRequest) => {
      request.complete({ width: '320', height: '240' });
    });
    expect(await requestEditorForm(target, form, fallback)).toEqual({ width: '320', height: '240' });
    expect(fallback).toHaveBeenCalledOnce();
    unregister();
    expect(await requestEditorForm(target, form, fallback)).toBeNull();
  });
});
