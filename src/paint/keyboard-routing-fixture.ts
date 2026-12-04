import { vi } from 'vitest';
import type { KeyboardInput, KeyboardPorts, KeyboardState, KeyboardTarget } from './engine/keyboard-routing-types';

export function keyboardFixture(input: Partial<KeyboardInput> = {}) {
  const calls: string[] = [];
  const effect = (name: string) =>
    vi.fn(() => {
      calls.push(name);
    });
  const state: KeyboardState = {
    exporting: false,
    gesture: false,
    touches: false,
    smartPending: false,
    space: false,
    modifiersHeld: false,
    floatingInpaint: false,
  };
  const target: KeyboardTarget = {
    input: false,
    editingText: false,
    control: false,
    spaceControl: false,
    canvas: true,
    palette: false,
  };
  const event: { -readonly [K in keyof KeyboardInput]: KeyboardInput[K] } = {
    key: 'x',
    code: 'KeyX',
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    altKey: false,
    isComposing: false,
    defaultPrevented: false,
    preventDefault: effect('prevent'),
    ...input,
  };
  const ports = {
    blocked: vi.fn(() => false),
    target: () => target,
    state: () => state,
    flushGesture: effect('flush'),
    syncModifiers: effect('sync'),
    refreshDragModifiers: effect('refresh'),
    smart: vi.fn(() => {
      calls.push('smart');
      return false;
    }),
    transform: vi.fn(() => {
      calls.push('transform');
      return false;
    }),
    commands: {
      undo: effect('undo'),
      redo: effect('redo'),
      export: effect('export'),
      selectAll: effect('selectAll'),
      clearMask: effect('clearMask'),
      fit: effect('fit'),
      actual: effect('actual'),
      zoomOut: effect('zoomOut'),
      zoomIn: effect('zoomIn'),
      cancelSmart: effect('cancelSmart'),
      cancelNavigation: effect('cancelNavigation'),
      cancelInpaint: effect('cancelInpaint'),
      clearSampling: effect('clearSampling'),
      deleteSelection: effect('deleteSelection'),
    },
    setSpace: vi.fn((held: boolean) => {
      state.space = held;
      calls.push('space:' + held);
    }),
    scroll: vi.fn(),
    stopMotion: vi.fn(() => {
      calls.push('stop');
      return false;
    }),
    shortcuts: { b: 'brush' },
    choose: vi.fn(),
  } satisfies KeyboardPorts<KeyboardInput>;
  return { calls, state, target, event, ports };
}
