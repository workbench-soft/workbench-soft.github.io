// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuestProfileOwnerRecovery } from './GuestProfileOwnerRecovery.tsx';
import { buttonNamed } from './dom-test-support.ts';

const room = 'p-' + 'a'.repeat(24);
const onRecovered = vi.fn<() => void>();
afterEach(() => render(null, document.body));

describe('Guest profile owner recovery with a unavailable result', () => {
  beforeEach(async () => {
    onRecovered.mockClear();
    render(
      <GuestProfileOwnerRecovery
        room={room}
        locale="en"
        recover={async () => 'unavailable'}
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
      if (document.querySelector('output')?.textContent !== 'Owner recovery is unavailable. Please try again.')
        throw new Error(
          "Expected document.querySelector('output')?.textContent to be 'Owner recovery is unavailable. Please try again.'",
        );
    });
  });

  it('explains a unavailable result without reconnecting', () => {
    expect(onRecovered).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
