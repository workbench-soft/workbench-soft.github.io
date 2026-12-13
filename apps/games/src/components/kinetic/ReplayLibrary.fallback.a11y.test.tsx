// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReplayLibrary } from './ReplayLibrary.tsx';

const entry = { id: 'replay-one', name: 'Механизм', savedAt: 1724157600000, raw: '{}' };
const onOpen = vi.fn<(replay: typeof entry) => void>();
const onRemove = vi.fn<(id: string) => Promise<void>>().mockResolvedValue(undefined);
const onRefresh = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
const status = () => document.querySelector<HTMLOutputElement>('#replay-storage-status');

afterEach(() => {
  render(null, document.body);
  vi.restoreAllMocks();
});

describe('Replay library English fallback', () => {
  beforeEach(() => {
    render(
      <ReplayLibrary
        entries={[]}
        locale="pt-BR"
        busy={false}
        message="Unexpected storage error."
        onOpen={onOpen}
        onRemove={onRemove}
        onRefresh={onRefresh}
      />,
      document.body,
    );
  });

  it('uses English fallback and marks unknown errors as English', () => {
    expect(document.querySelector('details')?.lang).toBe('en');
    expect(document.querySelector('#replay-empty')?.textContent).toContain('No saved replays yet.');
    expect(status()?.lang).toBe('en');
    expect(status()?.textContent).toBe('Unexpected storage error.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
