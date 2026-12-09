// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CustomMissionObjectives } from './CustomMissionObjectives.tsx';
import { CustomPlayerPreview } from './CustomPlayerPreview.tsx';
import { createCustomDraft } from '../../shared/machine-custom-draft.ts';
import { playerChallengeFromDraft } from '../../shared/machine-custom-player.ts';
import type { CustomExtraGoal } from '../../shared/machine-custom-goals.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { objectiveCopy, objectiveErrorText } from '../../kinetic/custom-objective-copy.ts';
import { KINETIC_LANGS } from '../../kinetic/i18n/lang.ts';

afterEach(() => render(null, document.body));
const button = (text: string) => [...document.querySelectorAll('button')].find((b) => b.textContent === text)!;
const design = {
  parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300), part('domino', 'domino', 700, 268)],
  links: [],
};

describe('Additional custom objectives UI', () => {
  it('ships labels and error texts in all nine languages', () => {
    for (const lang of KINETIC_LANGS) {
      expect(objectiveCopy(lang).format('remove', { n: 2 })).toContain('2');
      expect(objectiveErrorText('custom-objective:upright', lang)).not.toContain('custom-objective');
    }
    expect(objectiveErrorText('custom-objective:limit', 'en')).toBe('Choose at most three additional objectives.');
    expect(objectiveErrorText('Other failure', 'ru')).toBe('Other failure');
    expect(objectiveCopy('no-NO').lang).toBe('nb');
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
