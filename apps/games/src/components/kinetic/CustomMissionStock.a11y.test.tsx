// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomMissionDraftPanel } from './CustomMissionDraftPanel.tsx';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { buttonNamed, shown } from './dom-test-support.ts';

const design = { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] };
const initial = { title: 'Catch', description: 'Catch the ball.', hint: '', targetId: 'ball', lockedIds: [] };
const stock = () =>
  Array.from(document.querySelectorAll('fieldset')).find(
    (item) => item.querySelector('legend')?.textContent === 'Part budget and inventory',
  )!;
afterEach(() => render(null, document.body));

describe('Independent stock with an alternative type', () => {
  beforeEach(async () => {
    render(
      <CustomMissionDraftPanel design={design} initial={{ ...initial, x: 480, y: 270 }} onClose={() => undefined} />,
      document.body,
    );
    stock().querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => {
      if (!stock().querySelector('input[name="stock-beam"]'))
        throw new Error('Missing stock().querySelector(\'input[name="stock-beam"]\')');
    });
    const select = stock().querySelector<HTMLSelectElement>('select')!;
    select.value = 'ramp';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (buttonNamed('Add to stock')?.disabled !== false)
        throw new Error("Expected buttonNamed('Add to stock')?.disabled to be false");
    });
    buttonNamed('Add to stock')?.click();
    await vi.waitFor(() => {
      if (!stock().querySelector('input[name="stock-ramp"]'))
        throw new Error('Missing stock().querySelector(\'input[name="stock-ramp"]\')');
    });
  });

  it('offers alternative types without raising the total budget', () => {
    expect(stock().querySelector<HTMLInputElement>('input[name="custom-part-budget"]')?.value).toBe('1');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Independent stock excluding the reference', () => {
  beforeEach(async () => {
    render(
      <CustomMissionDraftPanel design={design} initial={{ ...initial, x: 480, y: 270 }} onClose={() => undefined} />,
      document.body,
    );
    stock().querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => {
      if (!stock().querySelector('input[name="stock-beam"]'))
        throw new Error('Missing stock().querySelector(\'input[name="stock-beam"]\')');
    });
    const select = stock().querySelector<HTMLSelectElement>('select')!;
    select.value = 'ramp';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (buttonNamed('Add to stock')?.disabled !== false)
        throw new Error("Expected buttonNamed('Add to stock')?.disabled to be false");
    });
    buttonNamed('Add to stock')?.click();
    await vi.waitFor(() => {
      if (!stock().querySelector('input[name="stock-ramp"]'))
        throw new Error('Missing stock().querySelector(\'input[name="stock-ramp"]\')');
    });
    stock().querySelector<HTMLButtonElement>('button[aria-label="Remove Platform from stock"]')?.click();
    await vi.waitFor(() => {
      if (stock().querySelector('input[name="stock-beam"]') !== null)
        throw new Error('Unexpected stock().querySelector(\'input[name="stock-beam"]\')');
    });
    buttonNamed('Validate reference locally')?.click();
    await vi.waitFor(() => {
      if (!shown('uses more parts than the stock')) throw new Error("Missing text 'uses more parts than the stock'");
    });
  }, 15_000);

  it('rejects an excluded reference with a labelled status', () => {
    expect(document.body.textContent).toContain('The reference solution uses more parts than the stock.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
