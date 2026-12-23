import { vi } from 'vitest';

export function projectOpeningFixture() {
  const calls: string[] = [];
  const effect = (name: string) =>
    vi.fn((..._args: unknown[]) => {
      calls.push(name);
    });
  let loading = false;
  const state = { generation: Symbol() };
  const current = { width: 24, height: 32, raster: {} };
  const loaded = {
    record: null as { name?: string; baseline?: unknown } | null,
    current,
    baseline: { ...current, raster: {} },
    past: [{ ...current, raster: {} }],
    next: [{ ...current, raster: {} }],
    damaged: false,
  };
  const ports = {
    busy: vi.fn(() => loading),
    generation: () => state.generation,
    setLoading: vi.fn((value: boolean) => {
      loading = value;
      calls.push('loading:' + value);
    }),
    load: vi.fn(async (_file: { name?: string } | null, _id: string | null) => {
      calls.push('load');
      return loaded;
    }),
    confirmDiscard: vi.fn(async () => {
      calls.push('confirm');
      return true;
    }),
    reset: effect('reset'),
    restore: effect('restore'),
    setBaseline: effect('baseline'),
    replaceHistory: effect('history'),
    setName: effect('name'),
    setDraftId: effect('draft'),
    checkpoint: vi.fn((..._args: unknown[]) => {
      calls.push('checkpoint');
      return true;
    }),
    status: effect('status'),
    enableReset: effect('enableReset'),
    markSaved: effect('saved'),
    refreshHistory: effect('refreshHistory'),
    refreshRecent: vi.fn(async () => {
      calls.push('recent');
    }),
    recentOpen: vi.fn(() => false),
    damagedNotice: effect('damaged'),
    say: effect('say'),
    scheduleRecovery: effect('schedule'),
  };
  return { ports, loaded, calls, state };
}
