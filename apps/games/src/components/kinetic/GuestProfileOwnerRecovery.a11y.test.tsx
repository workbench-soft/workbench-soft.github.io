// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GuestProfileOwnerRecovery } from './GuestProfileOwnerRecovery.tsx';
import { KINETIC_LANGS as KINETIC_LANGUAGES } from '../../kinetic/i18n/lang.ts';
import { ownerRecoveryCopy } from '../../kinetic/owner-recovery-copy.ts';

const room = 'p-' + 'a'.repeat(24);
afterEach(() => render(null, document.body));
const buttons = () => [...document.querySelectorAll('button')];
const button = (text: string) => buttons().find((entry) => entry.textContent === text)!;

describe('Guest profile owner recovery', () => {
  it('stays hidden for public workshops', () => {
    render(<GuestProfileOwnerRecovery room={'a'.repeat(24)} />, document.body);
    expect(document.body.textContent).toBe('');
  });

  it('requires confirmation and reports a restored owner', async () => {
    const recover = vi.fn<(room: string) => Promise<'recovered'>>(async () => 'recovered');
    const onRecovered = vi.fn<() => void>();
    render(
      <GuestProfileOwnerRecovery room={room} locale="en" recover={recover} onRecovered={onRecovered} />,
      document.body,
    );
    button('Recover owner access on this device').click();
    await vi.waitFor(() => expect(button('Confirm owner recovery')).toBeTruthy());
    expect(recover).not.toHaveBeenCalled();
    await expect(document.body).toBeAccessible();
    button('Confirm owner recovery').click();
    await vi.waitFor(() => expect(onRecovered).toHaveBeenCalledOnce());
    expect(recover).toHaveBeenCalledWith(room);
    expect(document.querySelector('output')?.textContent).toBe('Owner access restored. Reconnecting…');
  });

  it.each([
    ['member', 'This device already has access to this workshop.'],
    ['not-linked', 'This profile is not linked to the workshop owner.'],
    ['unavailable', 'Owner recovery is unavailable. Please try again.'],
  ] as const)('explains a %s result without reconnecting', async (result, text) => {
    const onRecovered = vi.fn<() => void>();
    const recover = async () => result;
    render(
      <GuestProfileOwnerRecovery room={room} locale="en" recover={recover} onRecovered={onRecovered} />,
      document.body,
    );
    button('Recover owner access on this device').click();
    await vi.waitFor(() => expect(button('Confirm owner recovery')).toBeTruthy());
    button('Confirm owner recovery').click();
    await vi.waitFor(() => expect(document.querySelector('output')?.textContent).toBe(text));
    expect(onRecovered).not.toHaveBeenCalled();
  });

  it('ships every label in all nine languages', () => {
    const english = ownerRecoveryCopy('en');
    const keys = [
      'action',
      'explain',
      'confirm',
      'cancel',
      'working',
      'recovered',
      'member',
      'notLinked',
      'unavailable',
    ] as const;
    const missing = KINETIC_LANGUAGES.flatMap((lang) =>
      keys.filter((key) => !ownerRecoveryCopy(lang)[key]).map((key) => lang + '.' + key),
    );
    const same = KINETIC_LANGUAGES.filter((lang) => lang !== 'en').flatMap((lang) =>
      keys.filter((key) => ownerRecoveryCopy(lang)[key] === english[key]).map((key) => lang + '.' + key),
    );
    expect(missing).toEqual([]);
    expect(same).toEqual([]);
    expect(KINETIC_LANGUAGES.map((lang) => ownerRecoveryCopy(lang).lang)).toEqual([...KINETIC_LANGUAGES]);
    expect(ownerRecoveryCopy('no-NO').lang).toBe('nb');
    expect(ownerRecoveryCopy('pt-BR').lang).toBe('en');
  });
});
