// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuestProfileOwnerRecovery } from './GuestProfileOwnerRecovery.tsx';
import { buttonNamed } from './dom-test-support.ts';

const room = 'p-' + 'a'.repeat(24);
const recover = vi.fn<(room: string) => Promise<'recovered'>>(async () => 'recovered');
const onRecovered = vi.fn<() => void>();
afterEach(() => render(null, document.body));

describe('Guest profile owner recovery in a public workshop', () => {
  beforeEach(() => {
    render(
      <main>
        <h1>Kinetic</h1>
        <div id="recovery">
          <GuestProfileOwnerRecovery room={'a'.repeat(24)} />
        </div>
      </main>,
      document.body,
    );
  });

  it('stays hidden for public workshops', () => {
    expect(document.querySelector('#recovery')?.textContent).toBe('');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Guest profile owner recovery confirmation', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    render(
      <GuestProfileOwnerRecovery room={room} locale="en" recover={recover} onRecovered={onRecovered} />,
      document.body,
    );
    buttonNamed('Recover owner access on this device')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Confirm owner recovery') === undefined)
        throw new Error("Missing buttonNamed('Confirm owner recovery')");
    });
  });

  it('requires confirmation', () => {
    expect(recover).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Guest profile owner recovered', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    render(
      <GuestProfileOwnerRecovery room={room} locale="en" recover={recover} onRecovered={onRecovered} />,
      document.body,
    );
    buttonNamed('Recover owner access on this device')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Confirm owner recovery') === undefined)
        throw new Error("Missing buttonNamed('Confirm owner recovery')");
    });
    buttonNamed('Confirm owner recovery')?.click();
    await vi.waitFor(() => {
      if (onRecovered.mock.calls.length !== 1) throw new Error('Expected one call of onRecovered');
    });
  });

  it('reports a restored owner', () => {
    expect(recover).toHaveBeenCalledWith(room);
    expect(document.querySelector('output')?.textContent).toBe('Owner access restored. Reconnecting…');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
