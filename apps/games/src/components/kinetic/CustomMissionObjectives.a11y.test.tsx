// @vitest-environment jsdom
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomMissionObjectives } from './CustomMissionObjectives.tsx';
import type { CustomExtraGoal } from '../../shared/machine-custom-goals.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';

const button = (text: string) => Array.from(document.querySelectorAll('button')).find((b) => b.textContent === text)!;
const design = {
  parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300), part('domino', 'domino', 700, 268)],
  links: [],
};
let goals: CustomExtraGoal[] | undefined;
let added: CustomExtraGoal[] | undefined;
function Objectives() {
  const [current, setCurrent] = useState<CustomExtraGoal[] | undefined>([]);
  const change = (next: CustomExtraGoal[] | undefined) => {
    goals = next;
    setCurrent(next);
  };
  return <CustomMissionObjectives design={design} target="ball" goals={current ?? []} onChange={change} />;
}
afterEach(() => render(null, document.body));

describe('Added and retyped custom objective', () => {
  beforeEach(async () => {
    goals = [];
    render(<Objectives />, document.body);
    button('Add objective').click();
    added = goals;
    await vi.waitFor(() => {
      if (!document.querySelector('select')) throw new Error('Missing the objective type');
    });
    const select = document.querySelector<HTMLSelectElement>('select')!;
    select.value = 'deliver';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (document.querySelectorAll('input[type="number"]').length !== 2)
        throw new Error('Missing the delivery coordinates');
    });
  });

  it('adds and retypes labelled objectives with keyboard-reachable controls', () => {
    expect(added).toEqual([{ kind: 'topple', partId: '' }]);
    expect(goals?.[0]?.kind).toBe('deliver');
    expect(button('Remove objective 1')).toBeDefined();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Removed custom objective', () => {
  beforeEach(async () => {
    goals = [];
    render(<Objectives />, document.body);
    button('Add objective').click();
    await vi.waitFor(() => {
      if (button('Remove objective 1') === undefined) throw new Error("Missing button('Remove objective 1')");
    });
    button('Remove objective 1').click();
  });

  it('clears the objectives when the last one is removed', () => {
    expect(goals).toBeUndefined();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
