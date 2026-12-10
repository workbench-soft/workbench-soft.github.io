// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { landingCopy } from '../../kinetic/landing-copy.ts';
import { KineticLanding } from './KineticLanding.tsx';

const handlers = () => ({
  onContinue: vi.fn<() => void>(),
  onCampaign: vi.fn<() => void>(),
  onSandbox: vi.fn<() => void>(),
  onTogether: vi.fn<() => void>(),
});
const names = () => [...document.querySelectorAll('[data-landing]')].map((b) => b.getAttribute('data-landing'));
const button = (id: string) => document.querySelector<HTMLButtonElement>(`[data-landing="${id}"]`)!;

afterEach(() => render(null, document.body));

describe('Accessible Kinetic landing', () => {
  it('names the landing and offers four ways in by keyboard and touch', async () => {
    const h = handlers();
    render(<KineticLanding locale="fr" busy={false} locked={false} next={{ kind: 'here' }} {...h} />, document.body);
    const section = document.querySelector('section')!;
    expect(section.lang).toBe('fr');
    expect(document.querySelector('h2')?.textContent).toBe(landingCopy('fr').title);
    expect(names()).toEqual(['continue', 'campaign', 'sandbox', 'together']);
    for (const id of names()) button(id!).click();
    expect(h.onContinue).toHaveBeenCalledOnce();
    expect(h.onCampaign).toHaveBeenCalledOnce();
    expect(h.onSandbox).toHaveBeenCalledOnce();
    expect(h.onTogether).toHaveBeenCalledOnce();
    expect(document.querySelectorAll('.landing-how li')).toHaveLength(3);
    await expect(document.body).toBeAccessible();
  });

  it('keeps Campaign open while leaving the workshop is locked', () => {
    render(<KineticLanding busy={false} locked next={{ kind: 'room', room: 'p-1' }} {...handlers()} />, document.body);
    expect(button('campaign').disabled).toBe(false);
    expect(button('continue').disabled).toBe(true);
    expect(button('sandbox').disabled).toBe(true);
    expect(button('together').disabled).toBe(true);
  });

  it('hides Continue when there is nothing to return to', () => {
    render(<KineticLanding busy={false} locked={false} next={undefined} {...handlers()} />, document.body);
    expect(names()).toEqual(['campaign', 'sandbox', 'together']);
  });
});
