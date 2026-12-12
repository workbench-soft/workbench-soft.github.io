// @vitest-environment jsdom
import { webcrypto } from 'node:crypto';
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { customPublicationClient } from '../../kinetic/custom-publication-client.ts';
import { customPublicationFixture, publicationFile } from '../../kinetic/custom-publication-test-fixture.ts';
import { digest } from '../../shared/machine-mission-rule-digest.ts';
import { CustomPublicationEntry } from './CustomPublicationEntry.tsx';

const profileId = 'a'.repeat(32);
const input = customPublicationFixture();
const challenge = input.attempt.challenge;
const draftFile = publicationFile(input.draft, 'draft.json');
const attemptFile = publicationFile(input.attempt, 'attempt.json');
let requests = 0;
const client = customPublicationClient(async () => {
  requests += 1;
  if (requests === 1) return Response.json({ enabled: true, profileId });
  const revision = { schemaVersion: 1, revisionId: await digest(challenge), challenge };
  return Response.json({ kind: 'stored', revision }, { status: 201 });
});
const pickers = () => document.querySelectorAll<HTMLInputElement>('input[type="file"]');
const submit = () => document.querySelector<HTMLButtonElement>('button[type="submit"]')!;
beforeEach(() => vi.stubGlobal('crypto', webcrypto));
afterEach(() => {
  render(null, document.body);
  vi.unstubAllGlobals();
});

describe('Private mission verification with both files', () => {
  beforeEach(async () => {
    requests = 0;
    render(<CustomPublicationEntry profileId={profileId} client={client} />, document.body);
    await vi.waitFor(() => {
      if (!document.querySelector('summary')) throw new Error("Missing document.querySelector('summary')");
    });
    document.querySelector('summary')?.click();
    if (submit().disabled !== true) throw new Error('Expected submit().disabled to be true');
    Object.defineProperty(pickers()[0], 'files', { value: [draftFile], configurable: true });
    pickers()[0].dispatchEvent(new Event('change', { bubbles: true }));
    Object.defineProperty(pickers()[1], 'files', { value: [attemptFile], configurable: true });
    pickers()[1].dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (submit().disabled !== false) throw new Error('Expected submit().disabled to be false');
    });
  });

  it('requires both files before contacting the server', () => {
    expect(requests).toBe(1);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Private mission verification saved', () => {
  beforeEach(async () => {
    requests = 0;
    render(<CustomPublicationEntry profileId={profileId} client={client} />, document.body);
    await vi.waitFor(() => {
      if (!document.querySelector('summary')) throw new Error("Missing document.querySelector('summary')");
    });
    document.querySelector('summary')?.click();
    Object.defineProperty(pickers()[0], 'files', { value: [draftFile], configurable: true });
    pickers()[0].dispatchEvent(new Event('change', { bubbles: true }));
    Object.defineProperty(pickers()[1], 'files', { value: [attemptFile], configurable: true });
    pickers()[1].dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (submit().disabled !== false) throw new Error('Expected submit().disabled to be false');
    });
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (!document.querySelector('input[readonly]'))
        throw new Error("Missing document.querySelector('input[readonly]')");
    });
  });

  it('announces the server-verified revision accessibly', async () => {
    expect(document.querySelector('output')?.textContent).toContain('Verified private revision saved');
    expect(document.querySelector<HTMLInputElement>('input[readonly]')?.value).toBe(await digest(challenge));
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
