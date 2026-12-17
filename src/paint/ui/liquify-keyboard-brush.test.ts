import assert from 'node:assert/strict';
import { it } from 'vitest';
import { createLiquifyKeyboardBrush } from './liquify-keyboard-brush.js';
import { previewInputFixture, sample } from './liquify-preview-input-fixture.js';

const key = (name: string, changes = {}) => ({
  key: name,
  shiftKey: false,
  repeat: false,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  ...changes,
});

function fixture() {
  const calls: unknown[][] = [];
  let active = false;
  const end = (name: string) => () => {
    active = false;
    calls.push([name]);
  };
  const brush = createLiquifyKeyboardBrush({
    width: 200,
    height: 100,
    size: () => 64,
    stroke: {
      get active() {
        return active;
      },
      begin(point) {
        calls.push(['begin', point]);
        return (active = true);
      },
      move: (point) => calls.push(['move', point]),
      finish: end('finish'),
      discard: end('discard'),
    },
    moved: () => {},
    zoom: (ratio) => calls.push(['zoom', ratio]),
    fit: () => calls.push(['fit']),
  });
  return { brush, calls };
}

it('places the brush without painting, then drags one stroke between two presses', () => {
  const { brush, calls } = fixture();
  assert.deepEqual(brush.point, { x: 100, y: 50 });
  brush.press(key('ArrowLeft'));
  assert.deepEqual(calls, []);
  brush.press(key(' '));
  brush.press(key(' ', { repeat: true }));
  brush.press(key('ArrowDown', { shiftKey: true }));
  brush.place({ x: 1, y: 1 });
  brush.press(key('Enter'));
  assert.deepEqual(calls, [['begin', { x: 92, y: 50 }], ['move', { x: 92, y: 82 }], ['finish']]);
});

it('stops at the image edges and starts from the last pointer position', () => {
  const { brush } = fixture();
  brush.place({ x: 198, y: 3 });
  brush.press(key('ArrowRight'));
  brush.press(key('ArrowUp'));
  assert.deepEqual(brush.point, { x: 200, y: 0 });
});

it('uses Escape only to discard a stroke, so a second press can close the dialog', () => {
  const { brush, calls } = fixture();
  assert.equal(brush.press(key('Escape')), false);
  brush.press(key('Enter'));
  assert.equal(brush.press(key('Escape')), true);
  assert.deepEqual(calls.at(-1), ['discard']);
});

it('zooms and fits, and leaves other keys and system shortcuts alone', () => {
  const { brush, calls } = fixture();
  for (const name of ['+', '-', '0']) assert.equal(brush.press(key(name)), true);
  assert.deepEqual(calls, [['zoom', 1.25], ['zoom', 0.8], ['fit']]);
  assert.equal(brush.press(key('Tab')), false);
  assert.equal(brush.press(key('0', { ctrlKey: true })), false);
  assert.equal(brush.press(key('toString')), false);
});

it('gives a stroke to the pointer or the keyboard, whichever started it', () => {
  const { input, calls, brush } = previewInputFixture();
  assert.equal(input.keyboard.begin({ x: 5, y: 6 }), true);
  assert.equal(input.down(sample()), 'ignore');
  input.keyboard.move({ x: 9, y: 6 });
  input.keyboard.finish();
  assert.deepEqual(calls, [['begin', { x: 5, y: 6 }, brush], ['move', { x: 9, y: 6 }], ['finish']]);
  assert.equal(input.down(sample()), 'draw');
  assert.equal(input.keyboard.begin({ x: 5, y: 6 }), false);
  input.keyboard.discard();
  assert.equal(input.ownsPointer(1), true);
});
