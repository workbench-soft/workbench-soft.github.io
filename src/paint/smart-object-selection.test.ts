import { describe, expect, it, vi } from 'vitest';
import { selectSmartObject, smartReturnSource } from './engine/smart-object-selection';

function fixture() {
  return {
    hit: vi.fn((): { id: number; locked: boolean } | null => ({ id: 4, locked: true })),
    source: vi.fn(() => ({ id: 1 })),
    clearMask: vi.fn(),
    select: vi.fn(),
    picked: vi.fn(),
    target: vi.fn(),
    refreshFrame: vi.fn(),
    move: vi.fn(() => true),
    progress: vi.fn(),
    say: vi.fn(),
  };
}

describe('Paint smart object selection policy', () => {
  it('selects locked existing objects without editing them and sets the keyboard target', () => {
    const ports = fixture();
    expect(selectSmartObject({ x: 4.6, y: 2.3 }, ports)).toBe(true);
    expect(ports.clearMask).toHaveBeenCalledOnce();
    expect(ports.select).toHaveBeenCalledWith(4);
    expect(ports.picked).toHaveBeenCalledWith(4);
    expect(ports.target).toHaveBeenCalledWith({ x: 4, y: 2 });
    expect(ports.say).toHaveBeenCalledWith('Object layer selected. Unlock it to move.');
    expect(ports.source).not.toHaveBeenCalled();
    expect(ports.move).toHaveBeenCalledOnce();
  });

  it('activates Move for an unlocked object and announces readiness', () => {
    const ports = fixture();
    ports.hit.mockReturnValue({ id: 4, locked: false });
    expect(selectSmartObject({ x: 4, y: 2 }, ports)).toBe(true);
    expect(ports.move).toHaveBeenCalledOnce();
    expect(ports.say).toHaveBeenCalledWith('Existing object selected. Move active; drag to move it.');
  });

  it('returns to the base layer when recognition is requested outside an existing object', () => {
    const ports = fixture();
    ports.hit.mockReturnValue(null);
    expect(selectSmartObject({ x: 4, y: 2 }, ports)).toBe(false);
    expect(ports.select).toHaveBeenCalledWith(1);
    expect(ports.clearMask).not.toHaveBeenCalled();
    expect(ports.picked).not.toHaveBeenCalled();
    expect(ports.move).not.toHaveBeenCalled();
  });

  it('retains a selected recognition source and resolves an extracted-object source lazily', () => {
    const state = {
      selected: true,
      selectionLayer: 2,
      activeId: 2,
      pickedLayer: null,
      returnTool: null,
      previousTool: 'brush',
    };
    const source = vi.fn(() => 1);
    expect(smartReturnSource(state, source)).toBe(2);
    expect(source).not.toHaveBeenCalled();
    expect(smartReturnSource({ ...state, selected: false }, source)).toBeNull();
    expect(smartReturnSource({ ...state, selected: false, pickedLayer: 2 }, source)).toBe(1);
    expect(smartReturnSource({ ...state, selected: false, returnTool: 'smart' }, source)).toBe(1);
    expect(smartReturnSource({ ...state, selected: false, previousTool: 'smart' }, source)).toBe(1);
  });
});
