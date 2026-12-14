type Axis = 'x' | 'y';
type GuideView = { zoom: number; width: number; height: number; visible: boolean; busy: boolean };
type GuidePreview = { axis: Axis; id: number; node: HTMLDivElement };
type GuideOverlay = { rulerElements: Record<Axis, HTMLCanvasElement> };

export function createManualGuides(stage: HTMLElement, overlay: GuideOverlay, view: () => GuideView) {
  const guides = { x: new Map<number, HTMLDivElement>(), y: new Map<number, HTMLDivElement>() };
  let preview: GuidePreview | null = null;
  let rendered: string | null = null;

  function line(axis: Axis) {
    const node = stage.ownerDocument.createElement('div');
    node.className = 'alignment-line manual-guide alignment-' + axis;
    node.setAttribute('aria-hidden', 'true');
    stage.append(node);
    return node;
  }

  function position(axis: Axis, coordinate: number, node: HTMLDivElement, { zoom, width, height, visible } = view()) {
    node.hidden = !visible || coordinate < 0 || coordinate > (axis === 'x' ? width : height);
    node.style[axis === 'x' ? 'left' : 'top'] = coordinate * zoom + 'px';
  }

  function add(axis: string, coordinate: number) {
    const { width, height, busy } = view();
    if (busy || !guides[axis as Axis] || !Number.isFinite(coordinate)) return false;
    const value = Math.round(coordinate);
    if (value < 0 || value > (axis === 'x' ? width : height)) return false;
    if (!guides[axis as Axis].has(value)) guides[axis as Axis].set(value, line(axis as Axis));
    position(axis as Axis, value, guides[axis as Axis].get(value) as HTMLDivElement);
    return true;
  }

  for (const axis of ['x', 'y'] as const) {
    const ruler = overlay.rulerElements[axis];
    const coordinate = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      return Math.round((axis === 'x' ? event.clientX - rect.left : event.clientY - rect.top) / view().zoom);
    };
    ruler.addEventListener('pointerdown', (event) => {
      event.stopPropagation();
      if (event.button !== 0 || view().busy || preview) return;
      event.preventDefault();
      preview = { axis, id: event.pointerId, node: line(axis) };
      position(axis, coordinate(event), preview.node);
      ruler.setPointerCapture(event.pointerId);
    });
    ruler.addEventListener('pointermove', (event) => {
      if (preview?.id !== event.pointerId || preview.axis !== axis) return;
      event.stopPropagation();
      position(axis, coordinate(event), preview.node);
    });
    const finish = (event: PointerEvent) => {
      if (preview?.id !== event.pointerId || preview.axis !== axis) return;
      event.stopPropagation();
      preview.node.remove();
      preview = null;
      if (event.type !== 'pointerup') return;
      const rect = ruler.getBoundingClientRect();
      if (axis === 'x' ? event.clientX > rect.right : event.clientY > rect.bottom) add(axis, coordinate(event));
    };
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
      ruler.addEventListener(type, finish);
  }

  return {
    add,
    clear() {
      for (const axis of ['x', 'y'] as const) {
        for (const node of guides[axis].values()) node.remove();
        guides[axis].clear();
      }
    },
    values() {
      const { width, height } = view();
      return {
        x: [...guides.x.keys()].filter((value) => value <= width),
        y: [...guides.y.keys()].filter((value) => value <= height),
      };
    },
    render() {
      const state = view();
      const key = `${state.zoom}:${state.width}:${state.height}:${state.visible}`;
      if (key === rendered) return;
      for (const axis of ['x', 'y'] as const) {
        for (const [value, node] of guides[axis]) position(axis, value, node, state);
      }
      rendered = key;
    },
  };
}
