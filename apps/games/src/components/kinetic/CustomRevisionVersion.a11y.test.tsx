// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomRevisionLibrary } from './CustomRevisionLibrary.tsx';
import type { CustomRevisionClient } from '../../kinetic/custom-revision-client.ts';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { createCustomDraft } from '../../shared/machine-custom-draft.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { buttonNamed, shown } from './dom-test-support.ts';

const first = { revisionId: 'b'.repeat(64), title: 'Catch', description: 'Catch the ball.', budget: 1 };
const second = { ...first, revisionId: 'c'.repeat(64), title: 'Catch v2', previousRevisionId: first.revisionId };
const draft = createCustomDraft(
  { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] },
  { title: 'Catch v2', description: 'Catch.', hint: '', targetId: 'ball', lockedIds: [], x: 480, y: 270 },
);
const file = new File([JSON.stringify(draft)], 'catch.private-mission.json', { type: 'application/json' });
const challenge = customAttemptFixture();
const client: CustomRevisionClient = { list: async () => [second, first], read: async () => challenge };
afterEach(() => render(null, document.body));

describe('Own revision with an earlier version', () => {
  beforeEach(async () => {
    render(<CustomRevisionLibrary profileId={'a'.repeat(32)} client={client} />, document.body);
    document.querySelector('summary')?.click();
    buttonNamed('Load saved revisions')?.click();
    await vi.waitFor(() => {
      if (!shown('Replaces your earlier revision:')) throw new Error("Missing text 'Replaces your earlier revision:'");
    });
  });

  it('shows the earlier revision', () => {
    expect(document.body.textContent).toContain('Replaces your earlier revision: Catch · bbbb');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Own revision opened as a new version', () => {
  beforeEach(async () => {
    render(<CustomRevisionLibrary profileId={'a'.repeat(32)} client={client} />, document.body);
    document.querySelector('summary')?.click();
    buttonNamed('Load saved revisions')?.click();
    await vi.waitFor(() => {
      if (!document.querySelector('input[type="file"]'))
        throw new Error('Missing document.querySelector(\'input[type="file"]\')');
    });
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
    Object.defineProperty(input, 'files', { value: [file], configurable: true });
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (!shown('New version of revision:')) throw new Error("Missing text 'New version of revision:'");
    });
  });

  it('opens a draft file as its new version', () => {
    expect(document.body.textContent).toContain('New version of revision: ' + second.revisionId);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
