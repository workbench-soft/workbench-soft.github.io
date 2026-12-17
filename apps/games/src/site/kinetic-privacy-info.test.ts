import { describe, expect, it } from 'vitest';
import { INFO } from './info.ts';

describe('Kinetic privacy information', () => {
  it('distinguishes persistent Kinetic workshops from party-game retention and states that profiles were removed', () => {
    const en = INFO.privacy.en.sections.flatMap((section) => section.p).join(' ');
    const ru = INFO.privacy.ru.sections.flatMap((section) => section.p).join(' ');
    expect(en).toContain('The 30-minute party-game deletion rule does not apply to Kinetic.');
    expect(en).toContain('Kinetic has no profiles, accounts or registration.');
    expect(en).not.toContain('kinetic-profile');
    expect(ru).toContain('не распространяется на Kinetic');
    expect(ru).toContain('В Kinetic нет профилей');
  });
});
