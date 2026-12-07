// @vitest-environment jsdom
import { webcrypto } from 'node:crypto';
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { customPublicationClient } from '../../kinetic/custom-publication-client.ts';
import { customPublicationFixture, publicationFile } from '../../kinetic/custom-publication-test-fixture.ts';
import { digest } from '../../shared/machine-mission-rule-digest.ts';
import { CustomPublicationEntry } from './CustomPublicationEntry.tsx';

const profileId = 'a'.repeat(32);

function choose(index: number, file: File) {
  const input = document.querySelectorAll<HTMLInputElement>('input[type="file"]')[index];
  Object.defineProperty(input, 'files', { value: [file], configurable: true });
  input.dispatchEvent(new Event('change', { bubbles: true }));
}
beforeEach(() => vi.stubGlobal('crypto', webcrypto));
afterEach(() => {
  render(null, document.body);
  vi.unstubAllGlobals();
});

describe('Private mission verification form', () => {
  it('does not expose upload controls when the release gate is disabled', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 404 }));
    render(<CustomPublicationEntry profileId={profileId} client={customPublicationClient(request)} />, document.body);
    await vi.waitFor(() => expect(request).toHaveBeenCalledOnce());
    expect(document.querySelector('form')).toBeNull();
  });

  it('announces a failed availability check and supports retry', async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ enabled: true, profileId }));
    render(<CustomPublicationEntry profileId={profileId} client={customPublicationClient(request)} />, document.body);
    await vi.waitFor(() =>
      expect(document.querySelector('output')?.textContent).toContain('temporarily unavailable'),
    );
    expect(document.querySelector('form')).toBeNull();
    await expect(document.body).toBeAccessible();
    document.querySelector('button')?.click();
    await vi.waitFor(() => expect(document.querySelector('form')).not.toBeNull());
    expect(request).toHaveBeenCalledTimes(2);
    expect(document.querySelector('output')?.textContent).not.toContain('temporarily unavailable');
  });

  it('requires both files and announces the server-verified revision accessibly', async () => {
    const input = customPublicationFixture();
    const challenge = input.attempt.challenge;
    const revisionId = await digest(challenge);
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ enabled: true, profileId }))
      .mockResolvedValueOnce(
        Response.json({ kind: 'stored', revision: { schemaVersion: 1, revisionId, challenge } }, { status: 201 }),
      );
    render(<CustomPublicationEntry profileId={profileId} client={customPublicationClient(request)} />, document.body);
    await vi.waitFor(() => expect(document.querySelector('summary')).not.toBeNull());
    document.querySelector('summary')?.click();
    const submit = document.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    expect(submit.disabled).toBe(true);
    choose(0, publicationFile(input.draft, 'draft.json'));
    choose(1, publicationFile(input.attempt, 'attempt.json'));
    await vi.waitFor(() => expect(submit.disabled).toBe(false));
    expect(request).toHaveBeenCalledOnce();
    await expect(document.body).toBeAccessible();
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() =>
      expect(document.querySelector('output')?.textContent).toContain('Verified private revision saved'),
    );
    expect(document.querySelector<HTMLInputElement>('input[readonly]')?.value).toBe(revisionId);
    await expect(document.body).toBeAccessible();
  });
});
