// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { landingCopy } from '../../kinetic/landing-copy.ts';
import { KineticLanding } from './KineticLanding.tsx';

const french = landingCopy('fr');
const h = {
  onContinue: vi.fn<() => void>(),
  onCampaign: vi.fn<() => void>(),
  onSandbox: vi.fn<() => void>(),
  onTogether: vi.fn<() => void>(),
};
const names = () => Array.from(document.querySelectorAll('[data-landing]'), (b) => b.getAttribute('data-landing'));
const button = (id: string) => document.querySelector<HTMLButtonElement>(`[data-landing="${id}"]`)!;
afterEach(() => render(null, document.body));

describe('Kinetic landing ways in', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    render(<KineticLanding locale="fr" busy={false} locked={false} next={{ kind: 'here' }} {...h} />, document.body);
    button('continue').click();
    button('campaign').click();
    button('sandbox').click();
    button('together').click();
  });

  it('names the landing and offers four ways in by keyboard and touch', () => {
    expect(document.querySelector('section')?.lang).toBe('fr');
    expect(document.querySelector('h2')?.textContent).toBe(french.title);
    expect(names()).toEqual(['continue', 'campaign', 'sandbox', 'together']);
    expect(h.onContinue).toHaveBeenCalledOnce();
    expect(h.onCampaign).toHaveBeenCalledOnce();
    expect(h.onSandbox).toHaveBeenCalledOnce();
    expect(h.onTogether).toHaveBeenCalledOnce();
    expect(document.querySelectorAll('.landing-how li')).toHaveLength(3);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Kinetic landing in a locked workshop', () => {
  beforeEach(() => {
    render(<KineticLanding busy={false} locked next={{ kind: 'room', room: 'p-1' }} {...h} />, document.body);
  });

  it('keeps Campaign open while leaving the workshop is locked', () => {
    expect(button('campaign').disabled).toBe(false);
    expect(button('continue').disabled).toBe(true);
    expect(button('sandbox').disabled).toBe(true);
    expect(button('together').disabled).toBe(true);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Kinetic landing with nothing to continue', () => {
  beforeEach(() => {
    render(<KineticLanding busy={false} locked={false} next={undefined} {...h} />, document.body);
  });

  it('hides Continue when there is nothing to return to', () => {
    expect(names()).toEqual(['campaign', 'sandbox', 'together']);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
