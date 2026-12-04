import { vi } from 'vitest';
import type { Point, AxisLock } from './engine/axis-hover';
import type { GestureStartInput, GestureStartPorts, GestureStartState } from './engine/gesture-input-start-types';

type Axis = NonNullable<AxisLock['axis']>;
type Target = { inside: boolean; handle: boolean; corner: string | undefined };

export function gestureStartFixture(input: Partial<GestureStartInput> = {}) {
  const calls: string[] = [];
  const effect = (name: string) =>
    vi.fn(() => {
      calls.push(name);
    });
  const state: GestureStartState = {
    busy: false,
    loading: false,
    tool: 'brush',
    space: false,
    sampling: false,
    hasSource: false,
    isSelection: false,
  };
  const raw = { x: 15, y: 20 };
  const axis: Axis = { origin: raw, angle: 0 };
  const stage: Target = { inside: true, handle: false, corner: undefined };
  const target = { ...stage };
  const event = { button: 0, pointerId: 8, clientX: 200, clientY: 250, preventDefault: effect('prevent'), ...input };
  const ports = {
    read: () => state,
    settle: effect('settle'),
    flushView: effect('flush'),
    track: effect('track'),
    focus: effect('focus'),
    point: vi.fn(() => {
      calls.push('point');
      return raw;
    }),
    target: vi.fn(() => target),
    inside: vi.fn((target: Target) => target.inside),
    hover: vi.fn((): Point | null => null),
    hitTarget: vi.fn((): Target | null => null),
    stage: () => stage,
    corner: vi.fn((target: Target) => ({ handle: target.handle, corner: target.corner })),
    canEdit: vi.fn(() => true),
    beginPan: effect('beginPan'),
    setPan: effect('setPan'),
    refreshPointer: effect('refreshPointer'),
    captureViewport: effect('captureViewport'),
    mask: effect('mask'),
    invalidateSmart: effect('invalidateSmart'),
    smartPending: vi.fn(() => false),
    finishSmart: effect('finishSmart'),
    resize: effect('resize'),
    pointTool: effect('pointTool'),
    text: effect('text'),
    sample: effect('sample'),
    guide: effect('guide'),
    overlay: effect('overlay'),
    transform: effect('transform'),
    currentTransform: vi.fn((): { handle?: number; axis?: Axis | null } | null => null),
    axis: vi.fn(() => axis),
    smart: effect('smart'),
    wand: effect('wand'),
    maskMode: vi.fn(() => 'subtract'),
    drawing: effect('drawing'),
    say: effect('say'),
  } satisfies GestureStartPorts<GestureStartInput, Target, Axis>;
  return { calls, state, raw, axis, stage, target, event, ports };
}
