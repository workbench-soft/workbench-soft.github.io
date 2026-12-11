// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CustomMissionDraftPanel } from './CustomMissionDraftPanel.tsx';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';

afterEach(() => render(null, document.body));

const button = (label: string) =>
  [...document.querySelectorAll('button')].find((item) => item.textContent?.trim() === label);

describe('Accessible independent stock authoring', () => {
  it('offers alternative types and rejects an excluded reference with a labelled status', async () => {
    render(
      <CustomMissionDraftPanel
        design={{ parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] }}
        initial={{
          title: 'Catch',
          description: 'Catch the ball.',
          hint: '',
          targetId: 'ball',
          lockedIds: [],
          x: 480,
          y: 270,
        }}
        onClose={() => undefined}
      />,
      document.body,
    );
    const stock = [...document.querySelectorAll('fieldset')].find(
      (item) => item.querySelector('legend')?.textContent === 'Part budget and inventory',
    )!;
    stock.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => expect(stock.querySelector('input[name="stock-beam"]')).not.toBeNull());
    const select = stock.querySelector<HTMLSelectElement>('select')!;
    select.value = 'ramp';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => expect(button('Add to stock')?.disabled).toBe(false));
    button('Add to stock')?.click();
    await vi.waitFor(() => expect(stock.querySelector('input[name="stock-ramp"]')).not.toBeNull());
    expect(stock.querySelector<HTMLInputElement>('input[name="custom-part-budget"]')?.value).toBe('1');
    await expect(document.body).toBeAccessible();
    stock.querySelector<HTMLButtonElement>('button[aria-label="Remove Platform from stock"]')?.click();
    await vi.waitFor(() => expect(stock.querySelector('input[name="stock-beam"]')).toBeNull());
    button('Validate reference locally')?.click();
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain('The reference solution uses more parts than the stock.'),
    );
    await expect(document.body).toBeAccessible();
  }, 15_000);

  it('disables new placements at total budget even when other types remain', async () => {
    const challenge = customAttemptFixture();
    challenge.level.inventory = { beam: 1, ramp: 1 };
    render(
      <CustomPlayerPanel
        challenge={challenge}
        initial={[part('player-0', 'beam', 480, 300)]}
        onClose={() => undefined}
      />,
      document.body,
    );
    expect(button('Add part')?.disabled).toBe(true);
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
    await expect(document.body).toBeAccessible();
  });
});
