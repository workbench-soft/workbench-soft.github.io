// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuestProfileOwnerRecovery } from './GuestProfileOwnerRecovery.tsx';
import { buttonNamed } from './dom-test-support.ts';

const room = 'p-' + 'a'.repeat(24);
const onRecovered = vi.fn<() => void>();
afterEach(() => render(null, document.body));

describe('Guest profile owner recovery with a member result', () => {
  beforeEach(async () => {
    onRecovered.mockClear();
    render(
      <GuestProfileOwnerRecovery room={room} locale="en" recover={async () => 'member'} onRecovered={onRecovered} />,
      document.body,
    );
    buttonNamed('Recover owner access on this device')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Confirm owner recovery') === undefined)
        throw new Error("Missing buttonNamed('Confirm owner recovery')");
    });
    buttonNamed('Confirm owner recovery')?.click();
    await vi.waitFor(() => {
      if (document.querySelector('output')?.textContent !== 'This device already has access to this workshop.')
        throw new Error(
          "Expected document.querySelector('output')?.textContent to be 'This device already has access to this workshop.'",
        );
    });
  });

  it('explains a member result without reconnecting', () => {
    expect(onRecovered).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Guest profile owner recovery with a not-linked result', () => {
  beforeEach(async () => {
    onRecovered.mockClear();
    render(
      <GuestProfileOwnerRecovery
        room={room}
        locale="en"
        recover={async () => 'not-linked'}
        onRecovered={onRecovered}
      />,
      document.body,
    );
    buttonNamed('Recover owner access on this device')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Confirm owner recovery') === undefined)
        throw new Error("Missing buttonNamed('Confirm owner recovery')");
    });
    buttonNamed('Confirm owner recovery')?.click();
    await vi.waitFor(() => {
      if (document.querySelector('output')?.textContent !== 'This profile is not linked to the workshop owner.')
        throw new Error(
          "Expected document.querySelector('output')?.textContent to be 'This profile is not linked to the workshop owner.'",
        );
    });
  });

  it('explains a not-linked result without reconnecting', () => {
    expect(onRecovered).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
