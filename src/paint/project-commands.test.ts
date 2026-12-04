import { describe, expect, it, vi } from 'vitest';
import { createProjectCommands } from './engine/project-commands';
import { createProjectSession } from './engine/project-session';
import { createBlankProject } from './engine/new-project';

type Artwork = { pixels: string; opacity: number };

function fixture() {
  const original = { pixels: 'original', opacity: 1 };
  const session = createProjectSession<Artwork>(() => 'project-id');
  session.adopt(original, 'Drawing');
  const world = {
    current: { pixels: 'edited', opacity: 0.8 },
    saved: original,
    history: [{ pixels: 'earlier edit', opacity: 1 }],
    selection: true,
    busy: false,
  };
  const downloaded: Artwork[] = [];
  const ports = {
    session,
    busy: () => world.busy,
    settleOpacity: vi.fn(),
    download: vi.fn(() => {
      downloaded.push(world.current);
    }),
    markSaved: vi.fn(() => {
      world.saved = world.current;
    }),
    confirm: vi.fn(() => true),
    snapshot: () => world.current,
    restore: vi.fn((state: Artwork) => {
      world.current = state;
    }),
    clearSelection: vi.fn(() => {
      world.selection = false;
    }),
    remember: vi.fn((state: Artwork) => {
      world.history.push(state);
    }),
    dismissRecent: vi.fn(),
    flushRecovery: vi.fn(async () => true),
    recoveryError: vi.fn(),
    say: vi.fn(),
  };
  return { session, original, world, downloaded, ports, commands: createProjectCommands(ports) };
}

describe('Paint project save and revert commands', () => {
  it('includes a pending opacity edit in the downloaded project and only then marks it saved', () => {
    const { commands, ports, world, downloaded } = fixture();
    ports.settleOpacity.mockImplementation(() => {
      world.current = { ...world.current, opacity: 0.4 };
    });
    ports.download.mockImplementation(() => {
      expect(world.saved).not.toBe(world.current);
      downloaded.push(world.current);
    });
    expect(commands.save()).toBe(true);
    expect(downloaded).toEqual([{ pixels: 'edited', opacity: 0.4 }]);
    expect(world.saved).toBe(downloaded[0]);
    expect(ports.say).toHaveBeenCalledWith('Layered project saved.');
  });

  it('keeps the current artwork dirty if serialization or download fails', () => {
    const { commands, ports, world, original } = fixture();
    ports.download.mockImplementationOnce(() => {
      throw Error('Download blocked');
    });
    expect(commands.save()).toBe(false);
    expect(world.saved).toBe(original);
    expect(world.current.pixels).toBe('edited');
    expect(ports.markSaved).not.toHaveBeenCalled();
    expect(ports.say).toHaveBeenCalledWith('Could not save the layered project.');
    expect(commands.save()).toBe(true);
  });

  it.each(['gesture', 'loading'])('does not save or revert during %s work', (busy) => {
    const { commands, world, session, ports } = fixture();
    if (busy === 'gesture') world.busy = true;
    else session.beginLoad();
    expect(commands.save()).toBe(false);
    expect(commands.revert()).toBe(false);
    expect(ports.download).not.toHaveBeenCalled();
    expect(ports.confirm).not.toHaveBeenCalled();
    expect(world.current.pixels).toBe('edited');
  });

  it('reverts to the original as an undoable edit and preserves earlier undo history', async () => {
    const { commands, ports, world, original } = fixture();
    const before = world.current;
    const earlier = world.history[0];
    expect(commands.revert()).toBe(true);
    expect(world.current).toBe(original);
    expect(world.selection).toBe(false);
    expect(world.history).toEqual([earlier, before]);
    world.current = world.history.pop()!;
    expect(world.current).toBe(before);
    expect(world.history).toEqual([earlier]);
    expect(ports.dismissRecent).toHaveBeenCalledOnce();
    expect(ports.flushRecovery).toHaveBeenCalledOnce();
    expect(ports.markSaved).not.toHaveBeenCalled();
  });

  it('preserves artwork, selection and history when original reset is refused', () => {
    const { commands, ports, world } = fixture();
    const before = world.current;
    const history = [...world.history];
    ports.confirm.mockReturnValueOnce(false);
    expect(commands.revert()).toBe(false);
    expect(world.current).toBe(before);
    expect(world.history).toEqual(history);
    expect(world.selection).toBe(true);
    expect(ports.flushRecovery).not.toHaveBeenCalled();
  });

  it('does not offer a revert before an original exists', () => {
    const { commands, session, ports } = fixture();
    session.reset();
    expect(commands.revert()).toBe(false);
    expect(ports.confirm).not.toHaveBeenCalled();
  });

  it('retains an undoable reset if the subsequent recovery write rejects', async () => {
    const { commands, ports, world, original } = fixture();
    const before = world.current;
    ports.flushRecovery.mockRejectedValueOnce(Error('Quota exceeded'));
    expect(commands.revert()).toBe(true);
    await vi.waitFor(() => expect(ports.recoveryError).toHaveBeenCalledOnce());
    expect(world.current).toBe(original);
    expect(world.history.at(-1)).toBe(before);
  });
});

function blankFixture() {
  const world = { busy: false, generation: Symbol() };
  const ports = {
    busy: () => world.busy,
    generation: () => world.generation,
    requestSize: vi.fn(async (): Promise<{ width: unknown; height: unknown } | null> => ({
      width: '320',
      height: '200',
    })),
    maxPixels: 8000000,
    confirmDiscard: vi.fn(async (_message: string) => true),
    create: vi.fn(),
    refreshRecent: vi.fn(async () => 1),
    recoveryError: vi.fn(),
    say: vi.fn(),
  };
  return { world, ports };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe('Paint blank-project command', () => {
  it('creates a validated blank project after discard is accepted', async () => {
    const { ports } = blankFixture();
    expect(await createBlankProject(ports)).toBe(true);
    expect(ports.create).toHaveBeenCalledWith(320, 200, 'Untitled 320 × 200');
    expect(ports.refreshRecent).toHaveBeenCalledOnce();
  });

  it.each([
    [0, 200],
    [-1, 200],
    [1.5, 200],
    ['invalid', 200],
    [8193, 1],
    [1, 8193],
    [4000, 2001],
    [Infinity, 1],
  ])('rejects invalid dimensions %s × %s before asking to discard edits', async (width, height) => {
    const { ports } = blankFixture();
    ports.requestSize.mockResolvedValueOnce({ width, height });
    expect(await createBlankProject(ports)).toBe(false);
    expect(ports.confirmDiscard).not.toHaveBeenCalled();
    expect(ports.create).not.toHaveBeenCalled();
    expect(ports.say).toHaveBeenCalledWith('Enter a valid size, up to 8 megapixels.');
  });

  it('accepts the existing 8-megapixel and 8192-pixel limits', async () => {
    const { ports } = blankFixture();
    ports.requestSize.mockResolvedValueOnce({ width: 4000, height: 2000 });
    expect(await createBlankProject(ports)).toBe(true);
    ports.requestSize.mockResolvedValueOnce({ width: 8192, height: 1 });
    expect(await createBlankProject(ports)).toBe(true);
  });

  it('does not open the size form during another document operation', async () => {
    const { ports, world } = blankFixture();
    world.busy = true;
    expect(await createBlankProject(ports)).toBe(false);
    expect(ports.requestSize).not.toHaveBeenCalled();
  });

  it('preserves the document when the size form or discard prompt is cancelled', async () => {
    const { ports } = blankFixture();
    ports.requestSize.mockResolvedValueOnce(null);
    expect(await createBlankProject(ports)).toBe(false);
    expect(ports.confirmDiscard).not.toHaveBeenCalled();
    ports.confirmDiscard.mockResolvedValueOnce(false);
    expect(await createBlankProject(ports)).toBe(false);
    expect(ports.create).not.toHaveBeenCalled();
  });

  it.each(['generation', 'busy'])('ignores a size-form reply after %s changes', async (change) => {
    const { ports, world } = blankFixture();
    const form = deferred<{ width: number; height: number }>();
    ports.requestSize.mockReturnValueOnce(form.promise);
    const creating = createBlankProject(ports);
    if (change === 'generation') world.generation = Symbol();
    else world.busy = true;
    form.resolve({ width: 200, height: 100 });
    expect(await creating).toBe(false);
    expect(ports.confirmDiscard).not.toHaveBeenCalled();
    expect(ports.create).not.toHaveBeenCalled();
  });

  it.each(['generation', 'busy'])('ignores discard approval after %s changes during autosave', async (change) => {
    const { ports, world } = blankFixture();
    const confirmation = deferred<boolean>();
    ports.confirmDiscard.mockReturnValueOnce(confirmation.promise);
    const creating = createBlankProject(ports);
    await vi.waitFor(() => expect(ports.confirmDiscard).toHaveBeenCalledOnce());
    if (change === 'generation') world.generation = Symbol();
    else world.busy = true;
    confirmation.resolve(true);
    expect(await creating).toBe(false);
    expect(ports.create).not.toHaveBeenCalled();
  });

  it.each(['reject', 'throw'])(
    'reports a Recent refresh %s without rejecting an already-created project',
    async (failure) => {
      const { ports } = blankFixture();
      if (failure === 'reject') ports.refreshRecent.mockRejectedValueOnce(Error('Database closed'));
      else
        ports.refreshRecent.mockImplementationOnce(() => {
          throw Error('Database closed');
        });
      expect(await createBlankProject(ports)).toBe(true);
      await vi.waitFor(() => expect(ports.recoveryError).toHaveBeenCalledOnce());
      expect(ports.create).toHaveBeenCalledOnce();
    },
  );
});
