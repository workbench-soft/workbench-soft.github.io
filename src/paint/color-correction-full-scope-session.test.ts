import { describe, expect, it, vi } from 'vitest';
import { withFullScopeSession } from './engine/color-correction-full-scope-session';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import { calculateColorScopes } from './engine/color-correction-scopes';
import type { ColorCorrectionPanelSession } from './ui/color-correction-panel-types';

const preview = { width: 1, height: 1, pixels: Uint8ClampedArray.of(45, 70, 120, 255) };
const result = calculateColorScopes(preview);
const view = { settings: defaultAdvancedCorrection(), enabled: true };
function fixture(overrides: Partial<ColorCorrectionPanelSession> = {}, size = { width: 1, height: 1 }) {
  const pending: ((value: typeof result) => void)[] = [];
  const panel = {
    target: 'layer',
    index: 0,
    count: 1,
    mode: 'edit',
    forceDirty: false,
    preview,
    initial: view.settings,
    apply: vi.fn(async () => {}),
    remove: vi.fn(async () => {}),
    reorder: vi.fn(async () => {}),
    bake: vi.fn(async () => {}),
    cancel: vi.fn(),
    ...overrides,
  } satisfies ColorCorrectionPanelSession;
  const session = withFullScopeSession(
    panel,
    size,
    () => {},
    () => new Promise((resolve) => pending.push(resolve)),
  );
  return { panel, session, pending, start: () => session.fullScope!.measure(view, new AbortController().signal) };
}

describe('Paint full-resolution correction session', () => {
  it.each([
    ['apply', (s: ColorCorrectionPanelSession) => s.apply(view.settings, true)],
    ['remove', (s: ColorCorrectionPanelSession) => s.remove()],
    ['reorder', (s: ColorCorrectionPanelSession) => s.reorder(1)],
    ['bake', (s: ColorCorrectionPanelSession) => s.bake!()],
  ] as const)('%s retires unfinished measurements and closes the session', async (name, action) => {
    const f = fixture();
    const old = expect(f.start()).rejects.toThrow('Scope measurement retired.');
    await action(f.session);
    f.pending[0](result);
    await old;
    expect(f.panel[name]).toHaveBeenCalledTimes(1);
    await expect(f.start()).rejects.toThrow('Correction session closed.');
  });

  it('a failed commit does not resurrect old results; a fresh request can succeed', async () => {
    const f = fixture({
      apply: async () => {
        throw new Error('Commit failed.');
      },
    });
    const old = expect(f.start()).rejects.toThrow('Scope measurement retired.');
    await expect(f.session.apply(view.settings, true)).rejects.toThrow('Commit failed.');
    const fresh = f.start();
    f.pending[1](result);
    expect(await fresh).toBe(result);
    f.pending[0](result);
    await old;
  });

  it('blocks new measurement while a commit is pending', async () => {
    let complete!: () => void;
    const f = fixture({
      apply: () =>
        new Promise<void>((resolve) => {
          complete = resolve;
        }),
    });
    const old = expect(f.start()).rejects.toThrow('Scope measurement retired.');
    const commit = f.session.apply(view.settings, true);
    await expect(f.start()).rejects.toThrow('Correction session busy.');
    f.pending[0](result);
    await old;
    complete();
    await commit;
  });

  it('retains preview-only behavior for unsupported geometry', () => {
    const f = fixture({}, { width: 4000, height: 2001 });
    expect(f.session).toBe(f.panel);
    expect(f.session.fullScope).toBeUndefined();
  });

  it('closing delegates to the existing session and rejects pending work', async () => {
    const f = fixture();
    const old = expect(f.start()).rejects.toThrow('Scope measurement retired.');
    f.session.cancel();
    f.pending[0](result);
    await old;
    expect(f.panel.cancel).toHaveBeenCalledTimes(1);
    await expect(f.start()).rejects.toThrow('Correction session closed.');
  });
});
