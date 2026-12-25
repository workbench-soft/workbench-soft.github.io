import { beforeEach, describe, expect, it } from 'vitest';
import { consent } from '../../apps/runner-enrollment/src/browser-consent';
import type { Session, Storage } from '../../apps/runner-enrollment/src/types';
import { renderDocument } from '../test/accessibility';

const session = {
  id: 'a'.repeat(32),
  stage: 'pending',
  platform: 'win',
  arch: 'x64',
  machineName: 'STUDIO <PC>',
} as unknown as Session;
const storage = { put: async () => {} } as unknown as Storage;

describe('the page that connects a computer to the runners', () => {
  let body: HTMLElement;
  beforeEach(async () => {
    const request = new Request('https://runners.example/authorize');
    const response = await consent(request, { ...session }, storage);
    body = renderDocument(await response.text()).body;
  });

  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });

  it('names the computer and asks before it connects', () => {
    expect(body.querySelector('dd')?.textContent).toBe('STUDIO <PC>');
    expect(body.querySelector('input[type="checkbox"]')?.hasAttribute('required')).toBe(true);
    expect(body.querySelector('button')?.textContent).toBe('Continue with GitHub');
  });
});
