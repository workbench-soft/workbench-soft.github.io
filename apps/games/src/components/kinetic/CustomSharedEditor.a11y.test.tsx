// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CustomSharedEditor } from './CustomSharedEditor.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';

afterEach(() => render(null, document.body));

function button(label: string) {
  return Array.from(document.querySelectorAll('button')).find((item) => item.textContent?.trim() === label);
}

describe('Shared mission editor', () => {
  it('forks a construction into an attributed private draft and restores the construction on return', async () => {
    const source = customAttemptFixture();
    const id = 'a'.repeat(64);
    render(<CustomSharedEditor challenge={source} revisionId={id} onClose={() => undefined} />, document.body);
    expect(button('Create private remix draft')?.disabled).toBe(true);
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(document.body.textContent).toContain('Parts used: 1 / 1'));
    await vi.waitFor(() => expect(button('Create private remix draft')?.disabled).toBe(false));
    button('Create private remix draft')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Remix source revision: ' + id));
    expect(document.body.textContent).toContain('Private mission draft');
    await expect(document.body).toBeAccessible();
    button('Close draft')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Parts used: 1 / 1'));
    await expect(document.body).toBeAccessible();
  });
});
