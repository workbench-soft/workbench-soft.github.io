// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CustomRevisionLibrary } from './CustomRevisionLibrary.tsx';
import type { CustomRevisionClient } from '../../kinetic/custom-revision-client.ts';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { lineageCopy } from '../../kinetic/custom-lineage-copy.ts';
import { KINETIC_LANGS } from '../../kinetic/i18n/lang.ts';
import { createCustomDraft } from '../../shared/machine-custom-draft.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';

const first = { revisionId: 'b'.repeat(64), title: 'Catch', description: 'Catch the ball.', budget: 1 };
const second = { ...first, revisionId: 'c'.repeat(64), title: 'Catch v2', previousRevisionId: first.revisionId };
const draft = createCustomDraft(
  { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] },
  { title: 'Catch v2', description: 'Catch.', hint: '', targetId: 'ball', lockedIds: [], x: 480, y: 270 },
);
afterEach(() => render(null, document.body));

describe('New versions of own revisions', () => {
  it('shows the earlier revision and opens a draft file as its new version', async () => {
    const client: CustomRevisionClient = {
      list: vi.fn<CustomRevisionClient['list']>().mockResolvedValue([second, first]),
      read: vi.fn<CustomRevisionClient['read']>().mockResolvedValue(customAttemptFixture()),
    };
    render(<CustomRevisionLibrary profileId={'a'.repeat(32)} client={client} />, document.body);
    document.querySelector('summary')?.click();
    [...document.querySelectorAll('button')].find((item) => item.textContent?.includes('Load saved'))?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Replaces your earlier revision: Catch · bbbb'));
    await expect(document.body).toBeAccessible();
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
    const file = new File([JSON.stringify(draft)], 'catch.private-mission.json', { type: 'application/json' });
    Object.defineProperty(input, 'files', { value: [file] });
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain('New version of revision: ' + second.revisionId),
    );
    await expect(document.body).toBeAccessible();
  });

  it('ships the version text in all nine languages', () => {
    for (const lang of KINETIC_LANGS) expect(lineageCopy(lang).format('previous', { id: 'x' })).toContain('x');
  });
});
