import { describe, expect, it } from 'vitest';
import { beginPartDrag, droppedKind, isPartDrag, partDragType } from './library-drop.ts';

function transfer() {
  const data = new Map<string, string>();
  return {
    effectAllowed: 'none',
    get types() {
      return [...data.keys()];
    },
    setData: (type: string, value: string) => data.set(type, value),
    getData: (type: string) => data.get(type) ?? '',
  } as unknown as DataTransfer;
}

describe('Library drag data', () => {
  it('only accepts recognized part kinds in the dedicated MIME type', () => {
    const drag = transfer();
    drag.setData('text/plain', 'ball');
    expect(isPartDrag(drag)).toBe(false);
    expect(droppedKind(drag)).toBeUndefined();
    expect(beginPartDrag(drag, 'ball')).toBe(true);
    expect(drag.effectAllowed).toBe('copy');
    expect(droppedKind(drag)).toBe('ball');
    drag.setData(partDragType, '__proto__');
    expect(droppedKind(drag)).toBeUndefined();
    drag.setData(partDragType, 'unknown');
    expect(droppedKind(drag)).toBeUndefined();
    expect(droppedKind(null)).toBeUndefined();
  });
});
