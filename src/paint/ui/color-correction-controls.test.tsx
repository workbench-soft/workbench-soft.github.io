import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe';
import { correctionCopy } from './color-correction-copy';
import { CorrectionBasicControls } from './CorrectionBasicControls';
import { CorrectionAdvancedControls } from './CorrectionAdvancedControls';
import { CorrectionChanges } from './CorrectionChanges';

describe('basic color correction controls', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <CorrectionBasicControls
        settings={defaultAdvancedCorrection()}
        edit={vi.fn()}
        copy={correctionCopy()}
        locked={new Set(['exposure'])}
        setLock={vi.fn()}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('exposes all 11 basic sliders, precise inputs, locks and reset controls with names', () => {
    expect(html.match(/type="range"/g)).toHaveLength(12);
    expect(html.match(/type="number"/g)).toHaveLength(12);
    expect(html.match(/type="checkbox"/g)).toHaveLength(11);
    expect(html).toContain('aria-label="Exposure (EV) — Value"');
    expect(html).toContain('aria-label="Keep during Auto: Exposure (EV)"');
    expect(html).toContain('aria-label="Reset: Exposure (EV)"');
  });
});

describe('advanced color correction controls', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <CorrectionAdvancedControls settings={defaultAdvancedCorrection()} edit={vi.fn()} copy={correctionCopy()} />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('renders advanced numeric alternatives and named selectors', () => {
    expect(html).toContain('Curves');
    expect(html).toContain('Levels');
    expect(html).toContain('Color mixer (HSL)');
    expect(html).toContain('Color grading');
    expect(html).toContain('Point 1 Input');
    expect(html).toContain('Point 1 Output');
    expect(html).toContain('Gamma');
  });
});

describe('proposed color correction changes', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <CorrectionChanges
        title="Auto"
        copy={correctionCopy()}
        changes={[{ kind: 'number', key: 'exposure', from: 0, to: 0.7, delta: 0.7 }]}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('shows both original and proposed values', () => {
    expect(html).toContain('Before: 0');
    expect(html).toContain('After: 0.7');
    expect(html).toContain('(+0.7)');
  });
});
