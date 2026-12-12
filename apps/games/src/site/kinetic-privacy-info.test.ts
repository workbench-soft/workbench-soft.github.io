import { describe, expect, it } from 'vitest';
import { INFO } from './info.ts';

describe('Kinetic privacy information', () => {
  it('distinguishes persistent Kinetic workshops and optional profile deletion from party-game retention', () => {
    const en = INFO.privacy.en.sections.flatMap((section) => section.p).join(' ');
    const ru = INFO.privacy.ru.sections.flatMap((section) => section.p).join(' ');
    expect(en).toContain('The 30-minute party-game deletion rule does not apply to Kinetic.');
    expect(en).toContain('Signing out revokes this device, not the profile.');
    expect(en).toContain('Cleanup can continue after the request is accepted.');
    expect(ru).toContain('не распространяется на Kinetic');
    expect(ru).toContain('не удаляет профиль');
  });
});
