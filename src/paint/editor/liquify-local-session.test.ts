import { beforeEach, expect, it, vi } from 'vitest';
import { openLocalLiquify } from './liquify-local-session.js';
import { brush, localLiquifyFixture } from './liquify-local-session-fixture.js';

const ports = vi.hoisted(() => ({
  unavailable: vi.fn(),
  active: vi.fn(),
  settle: vi.fn(),
  capture: vi.fn(),
  guard: vi.fn(),
  commit: vi.fn(),
  copy: vi.fn(),
  context: vi.fn(),
  overlay: vi.fn(),
  input: { selected: false, tool: 'brush', transformBounds: null },
  model: { opacityTransaction: { pending: false } },
  shared: { sharedEditor: { active: false } },
  surfaces: { mc: undefined as unknown, layerBounds: { get: vi.fn() } },
}));
vi.mock('./liquify-runtime-loader.js', async () => ({
  loadLiquifyRuntime: (await import('./liquify-local-session-fixture.js')).loadTestRuntime,
}));
vi.mock('../engine/raster-surface.js', () => ({ copyRasterSurface: ports.copy }));
vi.mock('./color-correction-availability.js', () => ({ correctionUnavailable: ports.unavailable }));
vi.mock('./document-state.js', () => ({ activeLayer: ports.active }));
vi.mock('./document-raster.js', () => ({ settleOpacity: ports.settle }));
vi.mock('./color-correction-capture.js', () => ({ captureLayerRevision: ports.capture }));
vi.mock('./color-correction-apply.js', () => ({ commitLocalLayerPatch: ports.commit }));
vi.mock('./dom.js', () => ({ context2D: ports.context }));
vi.mock('./selection-preview.js', () => ({ renderOverlay: ports.overlay }));
vi.mock('./state-input.js', () => ({ input: ports.input }));
vi.mock('./state-model.js', () => ({ model: ports.model }));
vi.mock('./state-shared.js', () => ({ shared: ports.shared }));
vi.mock('./state-surfaces.js', () => ({ surfaces: ports.surfaces }));
vi.mock('./surfaces.js', () => ({ makeCanvas: vi.fn() }));

let fixture: ReturnType<typeof localLiquifyFixture>;
beforeEach(() => {
  vi.resetAllMocks();
  fixture = localLiquifyFixture();
  ports.active.mockReturnValue(fixture.layer);
  ports.capture.mockReturnValue({ layer: fixture.layer, assertCurrent: ports.guard });
  ports.context.mockReturnValue(fixture.source);
  ports.copy.mockReturnValue({ canvas: fixture.canvas, context: fixture.context });
  ports.commit.mockImplementation(async (_layer, _patch, guard: () => void) => guard());
  ports.input.selected = false;
  ports.surfaces.mc = fixture.mask;
  ports.shared.sharedEditor.active = false;
  ports.model.opacityTransaction.pending = false;
});

it('commits one selected-layer preview through the existing history port', async () => {
  ports.input.selected = true;
  const edit = (await openLocalLiquify()).session!;
  expect(edit.dab(brush)).toEqual({ x: 96, y: 48, w: 1, h: 1 });
  expect(fixture.source.data).toEqual(fixture.original);
  edit.setBefore(true);
  expect(fixture.data).toEqual(fixture.original);
  expect(await edit.apply()).toBe(true);
  expect(fixture.data).not.toEqual(fixture.original);
  expect(ports.commit).toHaveBeenCalledTimes(1);
  expect(ports.commit).toHaveBeenCalledWith(fixture.layer, { canvas: fixture.canvas }, expect.any(Function));
  expect(edit.preview.width).toBe(192);
  expect(ports.overlay).toHaveBeenCalledOnce();
  expect(await edit.apply()).toBe(false);
});

it('disposes an unchanged preview without publication', async () => {
  const blank = (await openLocalLiquify()).session!;
  expect(await blank.apply()).toBe(false);
  expect(blank.preview.width).toBe(0);
  expect(ports.commit).not.toHaveBeenCalled();
});

it('disposes a canceled preview without publication', async () => {
  const cancelled = (await openLocalLiquify()).session!;
  cancelled.dab(brush);
  expect(cancelled.cancel()).toBe(true);
  expect(cancelled.preview.width).toBe(0);
  expect(ports.commit).not.toHaveBeenCalled();
});

it('rejects stale targets and shared or unavailable layers', async () => {
  const edit = (await openLocalLiquify()).session!;
  ports.shared.sharedEditor.active = true;
  expect(() => edit.dab(brush)).toThrow('Liquify target changed.');
  await expect(edit.apply()).rejects.toThrow('Liquify target changed.');
  expect(edit.preview.width).toBe(0);
  expect((await openLocalLiquify()).reason).toBe('sharedUnsupported');
  ports.shared.sharedEditor.active = false;
  const opening = openLocalLiquify();
  ports.model.opacityTransaction.pending = true;
  await expect(opening).rejects.toThrow('Liquify target changed.');
  expect(ports.copy).toHaveBeenCalledTimes(1);
  ports.model.opacityTransaction.pending = false;
  ports.unavailable.mockReturnValue('lockedHidden');
  expect((await openLocalLiquify()).reason).toBe('lockedHidden');
  expect(ports.commit).not.toHaveBeenCalled();
});
