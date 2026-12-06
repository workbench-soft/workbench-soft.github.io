import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe';
import { correctionCopy, correctionLocales } from './color-correction-copy';
import { CorrectionBasicControls } from './CorrectionBasicControls';
import { CorrectionAdvancedControls } from './CorrectionAdvancedControls';
import { CorrectionChanges } from './CorrectionChanges';

describe('P25 accessible correction control markup', () => {
  it('exposes all 11 basic sliders, precise inputs, locks and reset controls with names', () => {
    const html = renderToStaticMarkup(
      <CorrectionBasicControls
        settings={defaultAdvancedCorrection()}
        edit={vi.fn()}
        copy={correctionCopy()}
        locked={new Set(['exposure'])}
        setLock={vi.fn()}
      />,
    );
    expect(html.match(/type="range"/g)).toHaveLength(12);
    expect(html.match(/type="number"/g)).toHaveLength(12);
    expect(html.match(/type="checkbox"/g)).toHaveLength(11);
    expect(html).toContain('aria-label="Exposure (EV) — Value"');
    expect(html).toContain('aria-label="Keep during Auto: Exposure (EV)"');
    expect(html).toContain('aria-label="Reset: Exposure (EV)"');
  });

  it('renders advanced numeric alternatives, named selectors and both original and proposed values', () => {
    const html = renderToStaticMarkup(
      <CorrectionAdvancedControls settings={defaultAdvancedCorrection()} edit={vi.fn()} copy={correctionCopy()} />,
    );
    for (const text of [
      'Curves',
      'Levels',
      'Color mixer (HSL)',
      'Color grading',
      'Point 1 Input',
      'Point 1 Output',
      'Gamma',
    ])
      expect(html).toContain(text);
    const delta = renderToStaticMarkup(
      <CorrectionChanges
        title="Auto"
        copy={correctionCopy()}
        changes={[{ kind: 'number', key: 'exposure', from: 0, to: 0.7, delta: 0.7 }]}
      />,
    );
    expect(delta).toContain('Before: 0');
    expect(delta).toContain('After: 0.7');
    expect(delta).toContain('(+0.7)');
  });

  it('provides complete labels in every supported language and resolves regional locale tags', () => {
    const keys = Object.keys(correctionLocales.en);
    expect(Object.keys(correctionLocales)).toHaveLength(9);
    for (const locale of Object.values(correctionLocales)) {
      expect(Object.keys(locale)).toEqual(keys);
      expect(Object.values(locale).every((value) => value.trim())).toBe(true);
    }
    expect(correctionCopy('ru-RU').title).toBe('Цветокоррекция');
    expect(correctionCopy('no-NO')).toBe(correctionLocales.nb);
    expect(correctionCopy('xx')).toBe(correctionLocales.en);
  });
});
