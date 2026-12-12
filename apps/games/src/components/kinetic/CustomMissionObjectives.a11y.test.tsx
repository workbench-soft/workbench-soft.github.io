// @vitest-environment jsdom
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomMissionObjectives } from './CustomMissionObjectives.tsx';
import { CustomPlayerPreview } from './CustomPlayerPreview.tsx';
import { createCustomDraft } from '../../shared/machine-custom-draft.ts';
import { playerChallengeFromDraft } from '../../shared/machine-custom-player.ts';
import type { CustomExtraGoal } from '../../shared/machine-custom-goals.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';

const button = (text: string) => Array.from(document.querySelectorAll('button')).find((b) => b.textContent === text)!;
const design = {
  parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300), part('domino', 'domino', 700, 268)],
  links: [],
};
const draft = createCustomDraft(design, {
  title: 'Two goals',
  description: 'Catch and topple.',
  hint: '',
  targetId: 'ball',
  lockedIds: [],
  extraGoals: [{ kind: 'topple', partId: 'domino' }],
  x: 480,
  y: 270,
});
const challenge = playerChallengeFromDraft(draft);
let goals: CustomExtraGoal[] | undefined;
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
    await vi.waitFor(() => expect(goals).toEqual([{ kind: 'topple', partId: '' }]));
    const select = document.querySelector<HTMLSelectElement>('select')!;
    select.value = 'deliver';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => expect(document.querySelectorAll('input[type="number"]').length).toBe(2));
  });

  it('adds and retypes labelled objectives with keyboard-reachable controls', () => {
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
    await vi.waitFor(() => expect(button('Remove objective 1')).toBeDefined());
    button('Remove objective 1').click();
  });

  it('clears the objectives when the last one is removed', () => {
    expect(goals).toBeUndefined();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Custom objectives in the player preview', () => {
  beforeEach(() => {
    render(<CustomPlayerPreview challenge={challenge} placed={[]} />, document.body);
  });

  it('describes and draws every objective in the player preview', () => {
    expect(document.body.textContent).toContain('Knock over Domino at (700, 268)');
    expect(document.querySelectorAll('svg circle[r="40"]').length).toBe(1);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
