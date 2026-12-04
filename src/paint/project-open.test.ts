import { describe, expect, it, vi } from 'vitest';
import { createProjectOpener } from './engine/project-open';
import { createProjectSession } from './engine/project-session';

const state = (label: string) => ({
  width: 20,
  height: 10,
  activeId: 7,
  layers: [{ id: 7, layerKey: label, canvas: { pixels: label } }],
});
type State = ReturnType<typeof state>;
type FileInput = { name?: string };
type Loaded = {
  record?: { name?: string; baseline?: unknown };
  current: State;
  baseline: State;
  past: State[];
  next: State[];
};

function fixture() {
  let serial = 0;
  const session = createProjectSession<State>(() => `project-${++serial}`);
  const previous = state('previous');
  session.adopt(previous, 'Previous', 'previous-id');
  const loaded: Loaded = {
    current: state('loaded'),
    baseline: state('original'),
    past: [state('first edit'), state('second edit')],
    next: [state('redo')],
  };
  const world = {
    current: previous,
    past: [previous],
    next: [] as State[],
    saved: previous,
    generation: Symbol(),
    busy: false,
    recentOpen: false,
  };
  const checkpoints: unknown[] = [];
  const ports = {
    session,
    busy: () => world.busy,
    generation: () => world.generation,
    load: vi.fn(async (_file: FileInput | null, _draftId: string | null) => loaded),
    confirmDiscard: vi.fn(async (_message: string) => true),
    replaceDocument: vi.fn((next: State) => {
      session.reset();
      world.generation = Symbol();
      world.current = next;
    }),
    replaceHistory: vi.fn((past: State[], next: State[]) => {
      world.past = past;
      world.next = next;
    }),
    markRecovery: vi.fn((current: State, past: State[], next: State[]) => {
      checkpoints.push({
        id: session.id,
        name: session.name,
        original: session.original,
        current: world.current,
        past: world.past,
        next: world.next,
        checkpoint: { current, past, next },
      });
    }),
    canReset: vi.fn(),
    markSaved: vi.fn(() => {
      world.saved = world.current;
    }),
    refreshHistory: vi.fn(),
    refreshRecent: vi.fn(async () => 2),
    recentIsOpen: () => world.recentOpen,
    recoveryStatus: vi.fn(),
    recoveryError: vi.fn(),
    scheduleRecovery: vi.fn(),
    say: vi.fn(),
  };
  return { session, previous, loaded, world, checkpoints, ports, open: createProjectOpener(ports) };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe('Paint project opening', () => {
  it.each(['portable', 'recovery'])(
    'preserves artwork, original, history and identity after a %s decode error',
    async (kind) => {
      const { open, ports, session, world, previous } = fixture();
      const past = world.past;
      ports.load.mockRejectedValueOnce(new Error('Invalid project pixels'));
      expect(
        await open(kind === 'portable' ? { name: 'bad.paint.json' } : null, kind === 'recovery' ? 'bad' : null),
      ).toBe(false);
      expect(world.current).toBe(previous);
      expect(world.past).toBe(past);
      expect(session.original).toBe(previous);
      expect(session.id).toBe('previous-id');
      expect(session.name).toBe('Previous');
      expect(session.loading).toBe(false);
      expect(ports.confirmDiscard).not.toHaveBeenCalled();
      expect(ports.markSaved).not.toHaveBeenCalled();
      expect(ports.say).toHaveBeenCalledWith('Invalid project pixels');
      expect(ports.scheduleRecovery).toHaveBeenCalledOnce();
      expect(await open({ name: 'valid.paint.json' })).toBe(true);
    },
  );

  it('does not replace an existing project when discard is declined', async () => {
    const { open, ports, session, world, previous } = fixture();
    const past = world.past;
    ports.confirmDiscard.mockResolvedValueOnce(false);
    expect(await open({ name: 'replacement.paint.json' })).toBe(false);
    expect(world.current).toBe(previous);
    expect(world.past).toBe(past);
    expect(session.original).toBe(previous);
    expect(session.id).toBe('previous-id');
    expect(session.loading).toBe(false);
    expect(ports.replaceDocument).not.toHaveBeenCalled();
    expect(ports.markRecovery).not.toHaveBeenCalled();
    expect(ports.markSaved).not.toHaveBeenCalled();
    expect(await open({ name: 'replacement.paint.json' })).toBe(true);
  });

  it('adopts the recovered identity, baseline and ordered history before marking its checkpoint', async () => {
    const { open, loaded, world, session, checkpoints, ports } = fixture();
    loaded.record = { name: 'Recovered drawing', baseline: { format: 'workbench-paint' } };
    expect(await open(null, 'recovered-id')).toBe(true);
    expect(checkpoints).toEqual([
      {
        id: 'recovered-id',
        name: 'Recovered drawing',
        original: loaded.baseline,
        current: loaded.current,
        past: loaded.past,
        next: loaded.next,
        checkpoint: { current: loaded.current, past: loaded.past, next: loaded.next },
      },
    ]);
    expect(world.current).toBe(loaded.current);
    expect(world.past).toBe(loaded.past);
    expect(world.next).toBe(loaded.next);
    expect(session.original).toBe(loaded.baseline);
    expect(world.saved).toBe(loaded.current);
    expect(session.loading).toBe(false);
    expect(ports.recoveryStatus).toHaveBeenCalledWith(
      'Saved locally: Recovered drawing. Original and undo/redo retained.',
    );
    expect(ports.say).toHaveBeenCalledWith('Recent project opened with its edit history.');
  });

  it('uses a legacy recovered state as the new original without claiming a modern checkpoint', async () => {
    const { open, loaded, ports, session } = fixture();
    loaded.record = {};
    loaded.baseline = loaded.current;
    loaded.past = [];
    loaded.next = [];
    expect(await open(null, 'legacy-id')).toBe(true);
    expect(session.id).toBe('legacy-id');
    expect(session.original).toBe(loaded.current);
    expect(session.name).toBe('Recovered artwork');
    expect(ports.markRecovery).not.toHaveBeenCalled();
    expect(ports.recoveryStatus).not.toHaveBeenCalled();
    expect(ports.say).toHaveBeenCalledWith('Legacy draft opened. Its recovered state is the new original.');
  });

  it('gives a portable file a fresh identity and retains its filename', async () => {
    const { open, loaded, session, ports } = fixture();
    expect(await open({ name: 'Landscape.paint.json' })).toBe(true);
    expect(session.id).toBe('project-2');
    expect(session.name).toBe('Landscape.paint.json');
    expect(session.original).toBe(loaded.baseline);
    expect(ports.markRecovery).not.toHaveBeenCalled();
    expect(ports.say).toHaveBeenCalledWith('Layered project opened.');
  });

  it('blocks concurrent opens through decoding and discard/autosave confirmation', async () => {
    const { open, ports, loaded, session } = fixture();
    const decoding = deferred<Loaded>();
    const confirmation = deferred<boolean>();
    ports.load.mockReturnValueOnce(decoding.promise);
    ports.confirmDiscard.mockReturnValueOnce(confirmation.promise);
    const opening = open({ name: 'first.paint.json' });
    expect(session.loading).toBe(true);
    expect(await open({ name: 'second.paint.json' })).toBe(false);
    decoding.resolve(loaded);
    await vi.waitFor(() => expect(ports.confirmDiscard).toHaveBeenCalledOnce());
    expect(await open({ name: 'third.paint.json' })).toBe(false);
    expect(ports.load).toHaveBeenCalledOnce();
    confirmation.resolve(true);
    expect(await opening).toBe(true);
    expect(session.loading).toBe(false);
  });

  it('does not begin a load while a gesture is active or no source was selected', async () => {
    const { open, ports, world } = fixture();
    world.busy = true;
    expect(await open({ name: 'file.paint.json' })).toBe(false);
    world.busy = false;
    expect(await open(null)).toBe(false);
    expect(ports.load).not.toHaveBeenCalled();
  });

  it.each(['generation', 'gesture'])(
    'ignores a decoded project when the %s changes before confirmation',
    async (change) => {
      const { open, ports, world, loaded, previous, session } = fixture();
      const decoding = deferred<Loaded>();
      ports.load.mockReturnValueOnce(decoding.promise);
      const opening = open({ name: 'late.paint.json' });
      if (change === 'generation') world.generation = Symbol();
      else world.busy = true;
      decoding.resolve(loaded);
      expect(await opening).toBe(false);
      expect(world.current).toBe(previous);
      expect(session.id).toBe('previous-id');
      expect(session.loading).toBe(false);
      expect(ports.confirmDiscard).not.toHaveBeenCalled();
    },
  );

  it('ignores an accepted discard after the document generation changes during autosave', async () => {
    const { open, ports, world, previous, session } = fixture();
    const confirmation = deferred<boolean>();
    ports.confirmDiscard.mockReturnValueOnce(confirmation.promise);
    const opening = open({ name: 'late.paint.json' });
    await vi.waitFor(() => expect(ports.confirmDiscard).toHaveBeenCalledOnce());
    world.generation = Symbol();
    confirmation.resolve(true);
    expect(await opening).toBe(false);
    expect(world.current).toBe(previous);
    expect(session.id).toBe('previous-id');
    expect(session.loading).toBe(false);
    expect(ports.replaceDocument).not.toHaveBeenCalled();
  });

  it.each(['reject', 'throw'])(
    'reports a Recent refresh %s separately from a successful project adoption',
    async (failure) => {
      const { open, ports, world, loaded } = fixture();
      if (failure === 'reject') ports.refreshRecent.mockRejectedValueOnce(new Error('Database unavailable'));
      else
        ports.refreshRecent.mockImplementationOnce(() => {
          throw Error('Database unavailable');
        });
      expect(await open({ name: 'artwork.paint.json' })).toBe(true);
      expect(world.current).toBe(loaded.current);
      expect(world.saved).toBe(loaded.current);
      expect(ports.recoveryError).toHaveBeenCalledOnce();
      expect(ports.say).toHaveBeenLastCalledWith('Layered project opened.');
    },
  );

  it('lets Recent display the original loading error while releasing the project lock', async () => {
    const { open, ports, world, session, previous } = fixture();
    world.recentOpen = true;
    const error = Error('Missing recovery pixels');
    ports.load.mockRejectedValueOnce(error);
    await expect(open(null, 'broken')).rejects.toBe(error);
    expect(session.loading).toBe(false);
    expect(world.current).toBe(previous);
    expect(ports.scheduleRecovery).toHaveBeenCalledOnce();
  });

  it('releases the project lock if discard protection itself fails', async () => {
    const { open, ports, session, world, previous } = fixture();
    ports.confirmDiscard.mockRejectedValueOnce(Error('Autosave unavailable'));
    expect(await open({ name: 'artwork.paint.json' })).toBe(false);
    expect(session.loading).toBe(false);
    expect(world.current).toBe(previous);
    expect(ports.markSaved).not.toHaveBeenCalled();
  });
});
