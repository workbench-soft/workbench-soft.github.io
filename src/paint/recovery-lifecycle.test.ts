import { describe, expect, it, vi } from 'vitest';
import { createRecoveryLifecycle } from './engine/recovery-lifecycle';

function fixture() {
  const database = { name: 'paint-local-recovery' };
  const world = {
    original: false,
    busy: false,
    generation: Symbol(),
    enabled: true,
    current: false,
    ready: null as typeof database | null,
    restored: null as string | null,
  };
  const preferences = new Map<string, string>();
  const session = new Map<string, string>([['paint-recent-project', 'last-project']]);
  const ports = {
    preferences: {
      getItem: vi.fn((key: string) => preferences.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => {
        preferences.set(key, value);
      }),
    },
    sessionStorage: {
      getItem: vi.fn((key: string) => session.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => {
        session.set(key, value);
      }),
    },
    openDatabase: vi.fn(async (_onUnavailable: () => void) => database),
    ready: vi.fn((value: typeof database | null) => {
      world.ready = value;
    }),
    hasOriginal: () => world.original,
    busy: () => world.busy,
    generation: () => world.generation,
    refreshRecent: vi.fn(async () => 1),
    hasRecent: vi.fn((id: string) => id === 'last-project'),
    openRecent: vi.fn(async (id: string) => {
      world.restored = id;
      world.original = true;
    }),
    setEnabled: vi.fn((enabled: boolean) => {
      world.enabled = enabled;
    }),
    current: () => world.current,
    name: () => 'Sketch',
    schedule: vi.fn(),
    cancel: vi.fn(),
    status: vi.fn(),
    error: vi.fn(),
  };
  return { database, world, preferences, session, ports, lifecycle: createRecoveryLifecycle(ports) };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe('Paint recovery startup and preferences', () => {
  it('restores a known previous project after opening the database and honors a paused autosave preference', async () => {
    const { lifecycle, preferences, database, world, ports } = fixture();
    preferences.set('paint-local-recovery', 'off');
    await lifecycle.initialize();
    expect(world.ready).toBe(database);
    expect(world.enabled).toBe(false);
    expect(world.restored).toBe('last-project');
    expect(ports.schedule).toHaveBeenCalledOnce();
    expect(ports.status).not.toHaveBeenCalled();
    expect(ports.error).not.toHaveBeenCalled();
  });

  it.each(['original', 'gesture', 'generation'])(
    'does not restore over %s changes while storage opens',
    async (change) => {
      const { lifecycle, ports, world, database } = fixture();
      const opening = deferred<typeof database>();
      ports.openDatabase.mockReturnValueOnce(opening.promise);
      const startup = lifecycle.initialize();
      if (change === 'original') world.original = true;
      else if (change === 'gesture') world.busy = true;
      else world.generation = Symbol();
      opening.resolve(database);
      await startup;
      expect(world.ready).toBe(database);
      expect(world.restored).toBeNull();
      expect(ports.openRecent).not.toHaveBeenCalled();
      expect(ports.schedule).toHaveBeenCalledOnce();
    },
  );

  it('also rechecks existing work after the recent-project list finishes loading', async () => {
    const { lifecycle, ports, world } = fixture();
    const listing = deferred<number>();
    ports.refreshRecent.mockReturnValueOnce(listing.promise);
    const startup = lifecycle.initialize();
    await vi.waitFor(() => expect(ports.refreshRecent).toHaveBeenCalledOnce());
    world.original = true;
    listing.resolve(1);
    await startup;
    expect(ports.openRecent).not.toHaveBeenCalled();
  });

  it('keeps recovery usable when browser preferences and session storage are blocked', async () => {
    const { lifecycle, ports, world, database } = fixture();
    ports.preferences.getItem.mockImplementation(() => {
      throw Error('Blocked');
    });
    ports.preferences.setItem.mockImplementation(() => {
      throw Error('Blocked');
    });
    ports.sessionStorage.getItem.mockImplementation(() => {
      throw Error('Blocked');
    });
    ports.sessionStorage.setItem.mockImplementation(() => {
      throw Error('Blocked');
    });
    await lifecycle.initialize();
    expect(world.ready).toBe(database);
    expect(world.restored).toBeNull();
    expect(ports.error).not.toHaveBeenCalled();
    lifecycle.setEnabled(false);
    expect(world.enabled).toBe(false);
    expect(ports.cancel).toHaveBeenCalledOnce();
    expect(() => lifecycle.checkpoint('current-project')).not.toThrow();
    lifecycle.setEnabled(true);
    expect(world.enabled).toBe(true);
    expect(ports.schedule).toHaveBeenCalledTimes(2);
  });

  it('ignores a session pointer to a project no longer present in recent files', async () => {
    const { lifecycle, ports, session, world } = fixture();
    session.set('paint-recent-project', 'deleted-project');
    await lifecycle.initialize();
    expect(world.restored).toBeNull();
    expect(ports.openRecent).not.toHaveBeenCalled();
    expect(ports.status).toHaveBeenCalledWith('Select a recent file to continue editing.');
  });

  it('shows the empty-browser message without attempting restoration when no projects exist', async () => {
    const { lifecycle, ports, session } = fixture();
    session.clear();
    ports.refreshRecent.mockResolvedValueOnce(0);
    await lifecycle.initialize();
    expect(ports.status).toHaveBeenCalledWith('Projects stay in this browser.');
    expect(ports.openRecent).not.toHaveBeenCalled();
  });

  it('reports database-open failure without exposing a ready storage connection', async () => {
    const { lifecycle, ports, world } = fixture();
    ports.openDatabase.mockRejectedValueOnce(Error('IndexedDB unavailable'));
    await lifecycle.initialize();
    expect(world.ready).toBeNull();
    expect(ports.error).toHaveBeenCalledOnce();
    expect(ports.refreshRecent).not.toHaveBeenCalled();
    expect(ports.openRecent).not.toHaveBeenCalled();
  });

  it('reports a list failure without attempting automatic project restoration', async () => {
    const { lifecycle, ports, world, database } = fixture();
    ports.refreshRecent.mockRejectedValueOnce(Error('Transaction failed'));
    await lifecycle.initialize();
    expect(world.ready).toBe(database);
    expect(world.restored).toBeNull();
    expect(ports.error).toHaveBeenCalledOnce();
  });

  it('invalidates readiness after the storage connection closes', async () => {
    const { lifecycle, ports, world } = fixture();
    await lifecycle.initialize();
    ports.openDatabase.mock.calls[0][0]();
    expect(world.ready).toBeNull();
    expect(ports.error).toHaveBeenCalledOnce();
  });

  it('pauses autosave without deleting the last saved project pointer', () => {
    const { lifecycle, world, preferences, session, ports } = fixture();
    lifecycle.setEnabled(false);
    expect(world.enabled).toBe(false);
    expect(preferences.get('paint-local-recovery')).toBe('off');
    expect(session.get('paint-recent-project')).toBe('last-project');
    expect(ports.cancel).toHaveBeenCalledOnce();
    expect(ports.status).toHaveBeenCalledWith('Autosave paused. Existing recent projects are retained.');
    expect(ports.schedule).not.toHaveBeenCalled();
  });

  it('resumes saving unsaved artwork and reports an existing checkpoint without another write', () => {
    const { lifecycle, world, ports, preferences } = fixture();
    lifecycle.setEnabled(true);
    expect(preferences.get('paint-local-recovery')).toBe('on');
    expect(ports.schedule).toHaveBeenCalledOnce();
    world.current = true;
    lifecycle.setEnabled(true);
    expect(ports.schedule).toHaveBeenCalledOnce();
    expect(ports.status).toHaveBeenCalledWith('Saved locally: Sketch. Original and undo/redo retained.');
  });

  it('records the adopted project identity for the next browser restart', () => {
    const { lifecycle, session } = fixture();
    lifecycle.checkpoint('recovered-draft');
    expect(session.get('paint-recent-project')).toBe('recovered-draft');
  });
});
