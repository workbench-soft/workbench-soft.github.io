// @vitest-environment jsdom
import { webcrypto } from 'node:crypto';
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { customPublicationClient } from '../../kinetic/custom-publication-client.ts';
import { CustomPublicationEntry } from './CustomPublicationEntry.tsx';

const profileId = 'a'.repeat(32);
let checks = 0;
const disabled = customPublicationClient(async () => {
  checks += 1;
  return new Response(null, { status: 404 });
});
const flaky = customPublicationClient(async () => {
  checks += 1;
  return checks === 1 ? new Response(null, { status: 503 }) : Response.json({ enabled: true, profileId });
});
beforeEach(() => vi.stubGlobal('crypto', webcrypto));
afterEach(() => {
  render(null, document.body);
  vi.unstubAllGlobals();
});

describe('Private mission verification behind a disabled release gate', () => {
  beforeEach(async () => {
    checks = 0;
    render(
      <main>
        <h1>Kinetic</h1>
        <CustomPublicationEntry profileId={profileId} client={disabled} />
      </main>,
      document.body,
    );
    await vi.waitFor(() => {
      if (checks !== 1) throw new Error('Expected checks to be 1');
    });
  });

  it('does not expose upload controls when the release gate is disabled', () => {
    expect(document.querySelector('form')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Private mission verification after a failed availability check', () => {
  beforeEach(async () => {
    checks = 0;
    render(<CustomPublicationEntry profileId={profileId} client={flaky} />, document.body);
    await vi.waitFor(() => {
      if (!document.querySelector('output')) throw new Error("Missing document.querySelector('output')");
    });
  });

  it('announces a failed availability check', () => {
    expect(document.querySelector('output')?.textContent).toContain('temporarily unavailable');
    expect(document.querySelector('form')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Private mission verification availability retry', () => {
  beforeEach(async () => {
    checks = 0;
    render(<CustomPublicationEntry profileId={profileId} client={flaky} />, document.body);
    await vi.waitFor(() => {
      if (!document.querySelector('output')) throw new Error("Missing document.querySelector('output')");
    });
    document.querySelector('button')?.click();
    await vi.waitFor(() => {
      if (!document.querySelector('form')) throw new Error("Missing document.querySelector('form')");
    });
  });

  it('supports retry', () => {
    expect(checks).toBe(2);
    expect(document.querySelector('output')?.textContent).not.toContain('temporarily unavailable');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
