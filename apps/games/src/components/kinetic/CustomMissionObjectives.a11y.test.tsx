// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CustomMissionObjectives } from './CustomMissionObjectives.tsx';
import { CustomPlayerPreview } from './CustomPlayerPreview.tsx';
import { createCustomDraft } from '../../shared/machine-custom-draft.ts';
import { playerChallengeFromDraft } from '../../shared/machine-custom-player.ts';
import type { CustomExtraGoal } from '../../shared/machine-custom-goals.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { objectiveCopy, objectiveLanguages } from '../../kinetic/custom-objective-copy-more.ts';
import { objectiveCopyBase } from '../../kinetic/custom-objective-copy.ts';

afterEach(() => render(null, document.body));
const button = (text: string) => [...document.querySelectorAll('button')].find((b) => b.textContent === text)!;
const design = {
  parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300), part('domino', 'domino', 700, 268)],
  links: [],
};

describe('Additional custom objectives UI', () => {
  it('ships every label in all nine languages', () => {
    expect(objectiveLanguages.toSorted()).toEqual(['de', 'en', 'es', 'fr', 'ja', 'ko', 'nb', 'ru', 'zh']);
    const keys = Object.keys(objectiveCopyBase.en).toSorted();
    for (const lang of objectiveLanguages) {
      const copy = objectiveCopy(lang);
      expect(copy.lang).toBe(lang);
      for (const key of keys) expect(copy.format(key as never, { n: 1, part: 'P', x: 1, y: 2 })).not.toMatch(/\{/);
    }
    expect(objectiveCopy('no-NO').lang).toBe('nb');
    expect(objectiveCopy('pt-BR').lang).toBe('en');
  });

  it('adds, retypes and removes labelled objectives with keyboard-reachable controls', async () => {
    let goals: CustomExtraGoal[] | undefined = [];
    const view = () =>
      render(
        <CustomMissionObjectives
          design={design}
          target="ball"
          goals={goals ?? []}
          onChange={(next) => {
            goals = next;
            view();
          }}
        />,
        document.body,
      );
    view();
    button('Add objective').click();
    expect(goals).toEqual([{ kind: 'topple', partId: '' }]);
    const select = document.querySelector<HTMLSelectElement>('select')!;
    select.value = 'deliver';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => expect(document.querySelectorAll('input[type="number"]').length).toBe(2));
    await expect(document.body).toBeAccessible();
    button('Remove objective 1').click();
    expect(goals).toBeUndefined();
  });

  it('describes and draws every objective in the player preview', () => {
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
    render(<CustomPlayerPreview challenge={playerChallengeFromDraft(draft)} placed={[]} />, document.body);
    expect(document.body.textContent).toContain('Knock over Domino at (700, 268)');
    expect(document.querySelectorAll('svg circle[r="40"]').length).toBe(1);
  });
});
