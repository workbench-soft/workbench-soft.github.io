// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { KineticPrivacyLink } from './KineticPrivacyLink.tsx';

const link = () => document.querySelector<HTMLAnchorElement>('a')!;
afterEach(() => render(null, document.body));

describe('Privacy link', () => {
  beforeEach(() => {
    render(<KineticPrivacyLink locale="en-AU" />, document.body);
  });

  it('opens the privacy policy in a new tab', () => {
    expect(link().getAttribute('href')).toBe('/games/privacy/');
    expect(link().target).toBe('_blank');
    expect(link().rel).toBe('noopener noreferrer');
    expect(link().textContent).toContain('opens in a new tab');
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
