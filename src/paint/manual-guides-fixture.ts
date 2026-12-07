import { vi } from 'vitest';
import { createManualGuides } from './engine/manual-guides';

function guideNode() {
  let writes = 0;
  const style = new Proxy(
    { left: '', top: '' },
    {
      set(target, key, value) {
        writes++;
        return Reflect.set(target, key, value);
      },
    },
  );
  return { style, hidden: false, setAttribute: vi.fn(), remove: vi.fn(), writes: () => writes };
}

function rulerFixture() {
  const listeners = new Map<string, (event: PointerEvent) => void>();
  const capture = vi.fn();
  const element = {
    addEventListener: (type: string, listener: (event: PointerEvent) => void) => listeners.set(type, listener),
    getBoundingClientRect: () => ({ right: 24, bottom: 24 }),
    setPointerCapture: capture,
  };
  return {
    element: element as unknown as HTMLCanvasElement,
    capture,
    fire(type: string, extra: Partial<PointerEvent> = {}) {
      const event = { type, button: 0, pointerId: 1, clientX: 50, clientY: 50 };
      listeners.get(type)?.({ ...event, stopPropagation: vi.fn(), preventDefault: vi.fn(), ...extra } as PointerEvent);
    },
  };
}

export function setup() {
  const nodes: ReturnType<typeof guideNode>[] = [];
  vi.stubGlobal('document', { createElement: guideNode });
  const stage = {
    append: (node: ReturnType<typeof guideNode>) => nodes.push(node),
    getBoundingClientRect: () => ({ left: 10, top: 10 }),
  };
  const x = rulerFixture();
  const y = rulerFixture();
  const view = { zoom: 2, width: 100, height: 80, visible: true, busy: false };
  const guides = createManualGuides(
    stage as unknown as HTMLElement,
    { rulerElements: { x: x.element, y: y.element } },
    () => view,
  );
  return { nodes, guides, view, x, y };
}
