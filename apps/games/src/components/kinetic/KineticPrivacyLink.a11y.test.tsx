// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KineticPrivacyLink } from './KineticPrivacyLink.tsx';
import { GuestProfileSignIn } from './GuestProfileSignIn.tsx';

const create = vi.fn<() => void>();
const link = () => document.querySelector<HTMLAnchorElement>('a')!;
afterEach(() => render(null, document.body));

describe('Privacy link before creating a guest profile', () => {
  beforeEach(() => {
    create.mockClear();
    render(<GuestProfileSignIn busy={false} onCreate={create} onRedeem={() => {}} />, document.body);
    document.querySelector<HTMLAnchorElement>('.kinetic-privacy-link')!.focus();
  });

  it('provides privacy information before creating a guest profile', () => {
    const privacy = document.querySelector<HTMLAnchorElement>('.kinetic-privacy-link')!;
    expect(privacy.getAttribute('href')).toBe('/games/privacy/');
    expect(privacy.target).toBe('_blank');
    expect(privacy.rel).toBe('noopener noreferrer');
    expect(privacy.textContent).toContain('opens in a new tab');
    expect(create).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(privacy);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Russian privacy link', () => {
  beforeEach(() => {
    render(<KineticPrivacyLink locale="ru-RU" />, document.body);
  });

  it('links Russian readers to the Russian privacy page', () => {
    expect(link().lang).toBe('ru');
    expect(link().getAttribute('href')).toBe('/games/ru/privacy/');
    expect(link().textContent).toContain('Конфиденциальность');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
