import { vi } from 'vitest';
import type { EditorState } from './state.ts';
import type { Blueprint } from '../shared/machine.ts';
import { TouchGesture } from './pinch-gesture.ts';

export function groupState(sent = true) {
  const design: Blueprint = {
    parts: [
      { id: 'a', kind: 'gearDrive', x: 100, y: 100, a: 0.25, driveSpeed: 3 },
      { id: 'b', kind: 'gearSmall', x: 156, y: 100, a: -0.25 },
      { id: 'c', kind: 'ball', x: 300, y: 300, a: 0 },
    ],
    links: [{ id: 'mesh', from: 'a', to: 'b', length: 56, type: 'gear' }],
  };
  return {
    design,
    selected: 'a',
    selectedIds: new Set(['a', 'b']),
    connected: true,
    running: false,
    phase: 'edit',
    level: -1,
    orbit: false,
    member: { participantId: 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb', role: 'editor' },
    revision: { rev: 5, editProtocol: 1, editCapabilities: ['translate-parts'] },
    current: new Map(design.parts.map((p) => [p.id, { ...p }])),
    targets: new Map(design.parts.map((p) => [p.id, { ...p }])),
    drag: null,
    pan: null,
    turning: null,
    ghost: null,
    samples: [],
    firstLink: '',
    activePointer: 1,
    touch: new TouchGesture(),
    gridStep: 0,
    mechanicalSnap: false,
    scale: 1,
    ox: 0,
    oy: 0,
    width: 960,
    height: 620,
    send: vi.fn<(value: object) => boolean>(() => sent),
    invalidate: vi.fn<() => void>(),
    board: {
      getBoundingClientRect: () => ({ left: 0, top: 0 }),
      hasPointerCapture: () => true,
      releasePointerCapture: vi.fn<() => void>(),
    },
  } as unknown as EditorState;
}
