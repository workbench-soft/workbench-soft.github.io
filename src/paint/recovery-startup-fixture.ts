import { vi } from 'vitest';

export function recoveryStartupFixture() {
  const database = {};
  const state = { hasOriginal: false, busy: false, generation: Symbol(), enabled: true };
  let unavailable: (() => void) | undefined;
  const ports = {
    preference: vi.fn((): string | null => null),
    generation: () => state.generation,
    setEnabled: vi.fn((enabled: boolean) => {
      state.enabled = enabled;
    }),
    enabled: () => state.enabled,
    openDatabase: vi.fn(async (callback: () => void) => {
      unavailable = callback;
      return database;
    }),
    setDatabase: vi.fn(),
    setReady: vi.fn(),
    refreshRecent: vi.fn(async () => 2),
    previousId: vi.fn((): string | null => 'previous'),
    state: () => state,
    hasRecent: vi.fn(() => true),
    openRecent: vi.fn(async (_id: string) => {
      state.hasOriginal = true;
    }),
    status: vi.fn(),
    schedule: vi.fn(),
    error: vi.fn(),
  };
  return { database, state, ports, unavailable: () => unavailable?.() };
}
