// Generated from src/paint/engine/manual-guides.ts. Do not edit directly.
export function createManualGuides(stage, overlay, view) {
  const guides = { x: new Map(), y: new Map() };
  let preview = null;
  let rendered = null;
  function line(axis) {
    const node = stage.ownerDocument.createElement('div');
    node.className = 'alignment-line manual-guide alignment-' + axis;
    node.setAttribute('aria-hidden', 'true');
    stage.append(node);
    return node;
  }
  function position(axis, coordinate, node, { zoom, width, height, visible } = view()) {
    node.hidden = !visible || coordinate < 0 || coordinate > (axis === 'x' ? width : height);
    node.style[axis === 'x' ? 'left' : 'top'] = coordinate * zoom + 'px';
  }
  function add(axis, coordinate) {
    const { width, height, busy } = view();
    if (busy || !guides[axis] || !Number.isFinite(coordinate)) return false;
    const value = Math.round(coordinate);
    if (value < 0 || value > (axis === 'x' ? width : height)) return false;
    if (!guides[axis].has(value)) guides[axis].set(value, line(axis));
    position(axis, value, guides[axis].get(value));
    return true;
  }
  for (const axis of ['x', 'y']) {
    const ruler = overlay.rulerElements[axis];
    const coordinate = (event) => {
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
    const finish = (event) => {
      if (preview?.id !== event.pointerId || preview.axis !== axis) return;
      event.stopPropagation();
      preview.node.remove();
      preview = null;
      if (event.type !== 'pointerup') return;
      const rect = ruler.getBoundingClientRect();
      if (axis === 'x' ? event.clientX > rect.right : event.clientY > rect.bottom) add(axis, coordinate(event));
    };
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) ruler.addEventListener(type, finish);
  }
  return {
    add,
    clear() {
      for (const axis of ['x', 'y']) {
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
      for (const axis of ['x', 'y']) {
        for (const [value, node] of guides[axis]) position(axis, value, node, state);
      }
      rendered = key;
    },
  };
}
