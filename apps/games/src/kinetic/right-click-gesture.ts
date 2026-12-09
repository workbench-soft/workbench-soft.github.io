type Pointer = Pick<PointerEvent, 'pointerId' | 'button' | 'clientX' | 'clientY'>;

export function rightClickGesture() {
  let start: Pointer | undefined;
  let dragged = false;
  const track = (event: Pointer) => {
    if (start?.pointerId !== event.pointerId) return false;
    dragged ||= Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) >= 4;
    return !dragged;
  };
  return {
    begin(event: Pointer) {
      start = event.button === 2 ? event : undefined;
      dragged = false;
    },
    track,
    finish(event: Pointer) {
      const clicked = track(event) && event.button === 2;
      if (start?.pointerId === event.pointerId) start = undefined;
      return clicked;
    },
  };
}
