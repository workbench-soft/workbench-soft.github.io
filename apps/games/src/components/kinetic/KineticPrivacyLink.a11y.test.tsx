// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, expect, it, vi } from 'vitest';
import { KineticPrivacyLink } from './KineticPrivacyLink.tsx';
import { GuestProfileSignIn } from './GuestProfileSignIn.tsx';
import { INFO } from '../../site/info.ts';

afterEach(() => render(null, document.body));

it('provides privacy information before creating a guest profile', async () => {
  const create = vi.fn<() => void>();
  render(<GuestProfileSignIn busy={false} onCreate={create} onRedeem={() => {}} />, document.body);
  const link = document.querySelector<HTMLAnchorElement>('.kinetic-privacy-link')!;
  expect(link.getAttribute('href')).toBe('/games/privacy/');
  expect(link.target).toBe('_blank');
  expect(link.rel).toBe('noopener noreferrer');
  expect(link.textContent).toContain('opens in a new tab');
  expect(create).not.toHaveBeenCalled();
  link.focus();
  expect(document.activeElement).toBe(link);
  await expect(document.body).toBeAccessible();
});

it('links Russian readers to the Russian privacy page', async () => {
  render(<KineticPrivacyLink locale="ru-RU" />, document.body);
  const link = document.querySelector<HTMLAnchorElement>('a')!;
  expect(link.lang).toBe('ru');
  expect(link.getAttribute('href')).toBe('/games/ru/privacy/');
  expect(link.textContent).toContain('Конфиденциальность');
  await expect(document.body).toBeAccessible();
});

it('distinguishes persistent Kinetic workshops and optional profile deletion from party-game retention', () => {
  const en = INFO.privacy.en.sections.flatMap((section) => section.p).join(' ');
  const ru = INFO.privacy.ru.sections.flatMap((section) => section.p).join(' ');
  expect(en).toContain('The 30-minute party-game deletion rule does not apply to Kinetic.');
  expect(en).toContain('Signing out revokes this device, not the profile.');
  expect(en).toContain('Cleanup can continue after the request is accepted.');
  expect(ru).toContain('не распространяется на Kinetic');
  expect(ru).toContain('не удаляет профиль');
});
