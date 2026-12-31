import { setTimeout as delay } from 'node:timers/promises';

const keys = {
  Shift: '\uE008',
  Control: '\uE009',
  Alt: '\uE00A',
  Meta: '\uE03D',
  Enter: '\uE007',
  Escape: '\uE00C',
  Tab: '\uE004',
  Delete: '\uE017',
  Space: ' ',
  ArrowLeft: '\uE012',
  ArrowUp: '\uE013',
  ArrowRight: '\uE014',
  ArrowDown: '\uE015',
};

/**
 * Runs in the page. WebDriver points at whole pixels only, and the header can leave the canvas between 2 of them.
 * The editor measures from its view, so the view moves by that part of a pixel and the canvas goes with it.
 */
export function alignedBox(node) {
  if (node.id === 'stage') {
    const view = node.closest('.viewport');
    view.scrollIntoView({ block: 'center' });
    view.style.translate = 'none';
    const { x, y } = node.getBoundingClientRect();
    view.style.translate = `${Math.round(x) - x}px ${Math.round(y) - y}px`;
  }
  return node.getBoundingClientRect().toJSON();
}

/** Real keys and a real pointer of the browser. A drag is buffered until the button is released. */
export function pageInput(session, { pointer = 'mouse', control = 'Control' } = {}) {
  const act = (actions) => session.post('/actions', { actions });
  let place = [0, 0];
  let gesture = [];
  let held = false;
  // WebDriver takes whole pixels only, see alignedBox.
  const moved = ([x, y]) => ({ type: 'pointerMove', duration: 16, x: Math.round(x), y: Math.round(y) });
  const mouse = {
    async move(x, y, { steps = 1 } = {}) {
      const [left, top] = place;
      for (let i = 1; i <= steps; i++)
        gesture.push(moved([left + ((x - left) * i) / steps, top + ((y - top) * i) / steps]));
      place = [x, y];
      if (!held) gesture = gesture.slice(-1);
    },
    async down() {
      held = true;
      gesture.push({ type: 'pointerDown', button: 0 });
    },
    async up() {
      const send = (actions) => act([{ type: 'pointer', id: pointer, parameters: { pointerType: pointer }, actions }]);
      const lift = { type: 'pointerUp', button: 0 };
      const stroke = gesture;
      [held, gesture] = [false, []];
      if (pointer === 'touch') {
        // A separate pointerUp can leave the contact active. Release the held input through WebDriver.
        await send(stroke);
        await session.close('/actions');
      } else await send([...stroke, lift]);
      // A browser ignores a tap within 0.1 s of a finger stroke. No hand is that fast.
      if (pointer === 'touch') await delay(200);
    },
  };
  const press = async (chord) => {
    const parts = chord.split('+').map((name) => (name === 'Control' ? control : name));
    const codes = parts.map((name) => keys[name] ?? name);
    const down = codes.map((value) => ({ type: 'keyDown', value }));
    const up = codes.toReversed().map((value) => ({ type: 'keyUp', value }));
    await act([{ type: 'key', id: 'keyboard', actions: [...down, ...up] }]);
  };
  /** Two fingers start side by side and move apart. */
  const pinch = (from, to) =>
    act(
      from.map((start, finger) => ({
        type: 'pointer',
        id: 'finger' + finger,
        parameters: { pointerType: 'touch' },
        actions: [
          moved(start),
          { type: 'pointerDown', button: 0 },
          { ...moved(to[finger]), duration: 400 },
          { type: 'pointerUp', button: 0 },
        ],
      })),
    );
  return { mouse, pinch, keyboard: { press } };
}
