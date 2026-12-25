// No real pointer uses this id, so a mouse move can't disturb a drag made with the keyboard.
export const keyPointerId = -34;

/**
 * Sends keyboard input to the editor as pointer events, so pixels and history match a mouse.
 * The editor captures the pointer once a drag starts. That tells a drag from a click.
 */
export function createKeyPointer(stage: HTMLElement, viewport: HTMLElement, released: () => void) {
  let owner: HTMLElement | null = null;
  for (const element of [stage, viewport]) {
    const set = element.setPointerCapture.bind(element);
    const has = element.hasPointerCapture.bind(element);
    const release = element.releasePointerCapture.bind(element);
    element.setPointerCapture = (id) => {
      if (id === keyPointerId) owner = element;
      else set(id);
    };
    element.hasPointerCapture = (id) => (id === keyPointerId ? owner === element : has(id));
    element.releasePointerCapture = (id) => {
      if (id !== keyPointerId) return release(id);
      owner = null;
      released();
    };
  }
  function send(type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel', clientX: number, clientY: number) {
    const under = document.elementFromPoint(clientX, clientY);
    (type === 'pointerdown' && stage.contains(under) ? under! : stage).dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: keyPointerId,
        pointerType: 'mouse',
        isPrimary: true,
        button: type === 'pointermove' ? -1 : 0,
        buttons: owner || type === 'pointerdown' ? 1 : 0,
        pressure: owner || type === 'pointerdown' ? 0.5 : 0,
        clientX,
        clientY,
      }),
    );
    if (type === 'pointerup' || type === 'pointercancel') owner = null;
  }
  return { send, dragging: () => owner !== null };
}
