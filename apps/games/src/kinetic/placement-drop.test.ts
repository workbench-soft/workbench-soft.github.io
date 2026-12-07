import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bindLibraryDrop } from './library-drop-input.ts';
import { placementState, setPlacementAngle } from './placement-test-support.ts';
import { partDragType } from './library-drop.ts';
import { place } from './actions.ts';
import { runClient } from './run-control-state.ts';

const library = vi.hoisted(() => new Map<string, (event: DragEvent) => void>());
vi.mock('./dom.ts', () => ({
  el: () => ({ addEventListener: (name: string, handler: (event: DragEvent) => void) => library.set(name, handler) }),
}));
vi.mock('./actions.ts', () => ({ place: vi.fn<typeof place>(() => true) }));
vi.mock('./placement-ui.ts', () => ({ updatePlacement: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
beforeEach(() => {
  vi.clearAllMocks();
  library.clear();
});
afterEach(() => vi.unstubAllGlobals());
function fixture() {
  const s = placementState();
  const events = new Map<string, (event: DragEvent) => void>();
  Object.assign(s.board, {
    addEventListener: (name: string, handler: (event: DragEvent) => void) => events.set(name, handler),
  });
  vi.stubGlobal('document', { addEventListener: () => {} });
  bindLibraryDrop(s);
  const transfer = { types: [partDragType], getData: () => 'ramp', dropEffect: 'none' };
  const event = {
    clientX: 200,
    clientY: 250,
    dataTransfer: transfer,
    preventDefault: vi.fn<() => void>(),
  } as unknown as DragEvent;
  library.get('dragstart')!(event);
  return { s, events, transfer, event };
}

describe('Native library drag placement', () => {
  it('shows an invalid outside preview and submits a valid drop with the captured context', () => {
    const { s, events, transfer, event } = fixture();
    events.get('dragover')!({ ...event, clientX: 9000 } as DragEvent);
    expect(transfer.dropEffect).toBe('none');
    expect(s.ghost).toEqual({ x: 9000, y: 250 });
    events.get('dragover')!(event);
    expect(transfer.dropEffect).toBe('copy');
    events.get('drop')!(event);
    expect(place).toHaveBeenCalledExactlyOnceWith(s, 200, 250, expect.any(String));
    expect(s.ghost).toBeNull();
    expect(s.board.focus).toHaveBeenCalledOnce();
  });
  it('cancels a retained drag when the preview changes before dropping', () => {
    const { s, events, event } = fixture();
    events.get('dragover')!(event);
    setPlacementAngle(s, '90');
    events.get('dragover')!(event);
    events.get('drop')!(event);
    expect(place).not.toHaveBeenCalled();
    expect(s.ghost).toBeNull();
  });
  it('marks a held drag unavailable until a pending simulation operation settles', () => {
    const { s, events, transfer, event } = fixture();
    runClient(s).status = 'pending';
    events.get('dragover')!(event);
    expect(transfer.dropEffect).toBe('none');
    expect(place).not.toHaveBeenCalled();
    runClient(s).status = 'idle';
    events.get('dragover')!(event);
    expect(transfer.dropEffect).toBe('copy');
    events.get('drop')!(event);
    expect(place).toHaveBeenCalledOnce();
  });
});
