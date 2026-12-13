// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CustomPlayerPreview } from './CustomPlayerPreview.tsx';
import { createCustomDraft } from '../../shared/machine-custom-draft.ts';
import { playerChallengeFromDraft } from '../../shared/machine-custom-player.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';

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
afterEach(() => render(null, document.body));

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
