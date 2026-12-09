import { describe, expect, it, vi } from 'vitest';
import { selectSmartPoint } from './engine/smart-selection';
import type { SmartPoint, SmartResult } from './engine/smart-selection-session-types';

function fixture() {
  return {
    size: () => ({ width: 2000, height: 1000 }),
    selectExisting: vi.fn(() => false),
    editable: vi.fn(() => true),
    target: vi.fn(),
    feather: vi.fn(() => 0),
    method: () => 'fast',
    recognize: vi.fn((_point: SmartPoint, _w: number, _h: number, _method: string, _result: SmartResult) => {}),
    apply: vi.fn(),
    selected: vi.fn(() => true),
    refinable: vi.fn(),
    move: vi.fn(() => true),
    say: vi.fn(),
  };
}

describe('Paint smart selection command', () => {
  it.each([
    { x: NaN, y: 1 },
    { x: -1, y: 1 },
    { x: 1, y: 1000 },
  ])('rejects coordinates outside the document: %j', (point) => {
    const ports = fixture();
    selectSmartPoint(point, 'replace', ports);
    expect(ports.say).toHaveBeenCalledWith('Choose coordinates inside the image.');
    expect(ports.selectExisting).not.toHaveBeenCalled();
    expect(ports.recognize).not.toHaveBeenCalled();
    expect(ports.move).not.toHaveBeenCalled();
  });

  it('selects existing objects before edit gating and never replaces objects for combined masks', () => {
    const ports = fixture();
    ports.selectExisting.mockReturnValue(true);
    ports.editable.mockReturnValue(false);
    selectSmartPoint({ x: 10, y: 20 }, 'replace', ports);
    expect(ports.editable).not.toHaveBeenCalled();
    expect(ports.recognize).not.toHaveBeenCalled();
    selectSmartPoint({ x: 10, y: 20 }, 'add', ports);
    expect(ports.selectExisting).toHaveBeenCalledOnce();
    expect(ports.say).toHaveBeenCalledWith('Select a visible, unlocked layer first.');
  });

  it('recognizes the entire image and retains original mask mode and feather until completion', () => {
    const ports = fixture();
    ports.feather.mockReturnValue(4);
    selectSmartPoint({ x: 1999.5, y: 999.5 }, 'subtract', ports);
    expect(ports.target).toHaveBeenCalledWith({ x: 1999, y: 999 });
    expect(ports.recognize).toHaveBeenCalledWith({ x: 1999.5, y: 999.5 }, 2000, 1000, 'fast', expect.any(Function));
    expect(ports.move).not.toHaveBeenCalled();
    ports.feather.mockReturnValue(0);
    const coverage = new Uint8Array([255, 0]);
    ports.recognize.mock.calls[0][4](coverage, 2, 1, true);
    expect(ports.apply).toHaveBeenCalledWith(coverage, 2, 1, 2000, 1000, 'subtract', 4);
    expect(ports.refinable).toHaveBeenCalledWith(false);
    expect(ports.move).toHaveBeenCalledOnce();
    expect(ports.say).toHaveBeenCalledWith(expect.stringContaining('fast recognition. AI unavailable.'));
  });

  it.each([
    ['replace', 0, true, true],
    ['replace', 1, true, false],
    ['add', 0, true, false],
    ['replace', 0, false, false],
  ] as const)(
    'allows edge refinement only for a nonempty unfeathered replacement',
    (mode, radius, selected, refinable) => {
      const ports = fixture();
      ports.feather.mockReturnValue(radius);
      ports.selected.mockReturnValue(selected);
      selectSmartPoint({ x: 1, y: 2 }, mode, ports);
      ports.recognize.mock.calls[0][4](new Uint8Array(1), 1, 1);
      expect(ports.refinable).toHaveBeenCalledWith(refinable);
      expect(ports.move).toHaveBeenCalledTimes(selected ? 1 : 0);
      if (!selected) expect(ports.say).toHaveBeenCalledWith('No pixels selected.');
    },
  );
});
