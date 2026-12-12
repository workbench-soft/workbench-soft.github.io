// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomMissionDraftPanel } from './CustomMissionDraftPanel.tsx';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';

const design = { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] };
const initial = { title: 'Catch', description: 'Catch the ball.', hint: '', targetId: 'ball', lockedIds: [] };
const challenge = customAttemptFixture();
challenge.level.inventory = { beam: 1, ramp: 1 };
const placed = [part('player-0', 'beam', 480, 300)];
const button = (label: string) =>
  Array.from(document.querySelectorAll('button')).find((item) => item.textContent?.trim() === label);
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
    await vi.waitFor(() => expect(stock().querySelector('input[name="stock-beam"]')).not.toBeNull());
    const select = stock().querySelector<HTMLSelectElement>('select')!;
    select.value = 'ramp';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => expect(button('Add to stock')?.disabled).toBe(false));
    button('Add to stock')?.click();
    await vi.waitFor(() => expect(stock().querySelector('input[name="stock-ramp"]')).not.toBeNull());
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
    await vi.waitFor(() => expect(stock().querySelector('input[name="stock-beam"]')).not.toBeNull());
    const select = stock().querySelector<HTMLSelectElement>('select')!;
    select.value = 'ramp';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => expect(button('Add to stock')?.disabled).toBe(false));
    button('Add to stock')?.click();
    await vi.waitFor(() => expect(stock().querySelector('input[name="stock-ramp"]')).not.toBeNull());
    stock().querySelector<HTMLButtonElement>('button[aria-label="Remove Platform from stock"]')?.click();
    await vi.waitFor(() => expect(stock().querySelector('input[name="stock-beam"]')).toBeNull());
    button('Validate reference locally')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('uses more parts than the stock'));
  }, 15_000);

  it('rejects an excluded reference with a labelled status', () => {
    expect(document.body.textContent).toContain('The reference solution uses more parts than the stock.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Player stock at the total budget', () => {
  beforeEach(() => {
    render(<CustomPlayerPanel challenge={challenge} initial={placed} onClose={() => undefined} />, document.body);
  });

  it('disables new placements at total budget even when other types remain', () => {
    expect(button('Add part')?.disabled).toBe(true);
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
