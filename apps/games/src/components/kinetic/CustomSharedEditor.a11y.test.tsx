// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomSharedEditor } from './CustomSharedEditor.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { buttonNamed } from './dom-test-support.ts';

const source = customAttemptFixture();
const id = 'a'.repeat(64);
afterEach(() => render(null, document.body));

describe('Shared mission editor remix draft', () => {
  beforeEach(async () => {
    render(<CustomSharedEditor challenge={source} revisionId={id} onClose={() => undefined} />, document.body);
    expect(buttonNamed('Create private remix draft')?.disabled).toBe(true);
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(document.body.textContent).toContain('Parts used: 1 / 1'));
    await vi.waitFor(() => expect(buttonNamed('Create private remix draft')?.disabled).toBe(false));
    buttonNamed('Create private remix draft')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Remix source revision: '));
  });

  it('forks a construction into an attributed private draft', () => {
    expect(document.body.textContent).toContain('Remix source revision: ' + id);
    expect(document.body.textContent).toContain('Private mission draft');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Shared mission editor after closing the draft', () => {
  beforeEach(async () => {
    render(<CustomSharedEditor challenge={source} revisionId={id} onClose={() => undefined} />, document.body);
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(buttonNamed('Create private remix draft')?.disabled).toBe(false));
    buttonNamed('Create private remix draft')?.click();
    await vi.waitFor(() => expect(buttonNamed('Close draft')).toBeDefined());
    buttonNamed('Close draft')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Parts used: 1 / 1'));
  });

  it('restores the construction on return', () => {
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
