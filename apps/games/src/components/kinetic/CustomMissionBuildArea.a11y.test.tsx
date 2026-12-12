// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomMissionDraftPanel } from './CustomMissionDraftPanel.tsx';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { shown } from './dom-test-support.ts';

const design = { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] };
const initial = { title: 'Catch', description: 'Catch the ball.', hint: '', targetId: 'ball', lockedIds: [] };
const area = () =>
  Array.from(document.querySelectorAll('fieldset')).find(
    (item) => item.querySelector('legend')?.textContent === 'Construction area',
  );
const minX = () => document.querySelector<HTMLInputElement>('input[name="build-minX"]');
afterEach(() => render(null, document.body));

describe('Construction area enabled', () => {
  beforeEach(async () => {
    render(
      <CustomMissionDraftPanel design={design} initial={{ ...initial, x: 480, y: 270 }} onClose={() => undefined} />,
      document.body,
    );
    area()?.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => {
      if (!minX()) throw new Error('Missing minX()');
    });
  });

  it('enables labelled author fields', () => {
    expect(minX()).not.toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Construction area reference outside the area', () => {
  beforeEach(async () => {
    render(
      <CustomMissionDraftPanel design={design} initial={{ ...initial, x: 480, y: 270 }} onClose={() => undefined} />,
      document.body,
    );
    area()?.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => {
      if (!minX()) throw new Error('Missing minX()');
    });
    minX()!.value = '481';
    minX()!.dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (minX()?.value !== '481') throw new Error("Expected minX()?.value to be '481'");
    });
    Array.from(document.querySelectorAll('button'))
      .find((item) => item.textContent?.includes('Validate reference locally'))
      ?.click();
    await vi.waitFor(() => {
      if (!shown('inside the construction area')) throw new Error("Missing text 'inside the construction area'");
    });
  });

  it('reports an out-of-area reference', () => {
    expect(document.body.textContent).toContain('inside the construction area');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Construction area in the player', () => {
  beforeEach(() => {
    render(
      <CustomPlayerPanel
        challenge={{ ...customAttemptFixture(), buildArea: { minX: 480, minY: 300, maxX: 500, maxY: 320 } }}
        onClose={() => undefined}
      />,
      document.body,
    );
  });

  it('shows the rectangle and clamps initial player placement to its inclusive limits', () => {
    const inputs = [...document.querySelectorAll<HTMLInputElement>('input[type="number"]')];
    expect(inputs[0].min).toBe('480');
    expect(inputs[0].max).toBe('500');
    expect(inputs[1].min).toBe('300');
    expect(inputs[1].max).toBe('320');
    expect(inputs[1].value).toBe('300');
    expect(document.body.textContent).toContain('Construction area for part centres');
    expect(document.querySelector('svg rect[width="20"][height="20"]')).not.toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
