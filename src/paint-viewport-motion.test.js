import { describe, expect, it } from 'vitest';
import { createViewportMotion } from '../public/paint/modules/viewport-motion.js';

function setup() {
  let time = 0;
  let id = 0;
  let x = 0;
  let y = 0;
  let reduced = false;
  const frames = new Map();
  const motion = createViewportMotion({
    request: (callback) => {
      frames.set(++id, callback);
      return id;
    },
    cancel: (key) => frames.delete(key),
    now: () => time,
    reduced: () => reduced,
    move: (dx, dy) => {
      const nextX = Math.max(-500, Math.min(500, x + dx));
      const nextY = Math.max(-500, Math.min(500, y + dy));
      const actual = { x: nextX - x, y: nextY - y };
      x = nextX;
      y = nextY;
      return actual;
    },
  });
  function step(ms = 16) {
    time += ms;
    const batch = [...frames.values()];
    frames.clear();
    for (const callback of batch) callback(time);
  }
  function settle() {
    for (let i = 0; i < 120 && frames.size; i++) step();
    expect(frames.size).toBe(0);
  }
  return { motion, step, settle, position: () => ({ x, y }), reduce: () => (reduced = true) };
}

describe('Paint viewport motion', () => {
  it('smooths and accumulates wheel input without overshooting', () => {
    const s = setup();
    s.motion.scroll(100, -50);
    s.motion.scroll(40, -10);
    s.step();
    expect(s.position().x).toBeGreaterThan(0);
    expect(s.position().x).toBeLessThan(140);
    s.settle();
    expect(s.position().x).toBeCloseTo(140);
    expect(s.position().y).toBeCloseTo(-60);
  });
  it('keeps direct drag responsive and coasts after a quick release', () => {
    const s = setup();
    s.motion.begin();
    s.step();
    s.motion.drag(24, 0);
    expect(s.position().x).toBe(24);
    s.motion.release();
    s.settle();
    expect(s.position().x).toBeGreaterThan(24);
    expect(s.position().x).toBeLessThan(300);
  });
  it('cancels pending motion on new input and stops at boundaries', () => {
    const s = setup();
    s.motion.scroll(1000, 20);
    s.settle();
    expect(s.position().x).toBe(500);
    expect(s.position().y).toBeCloseTo(20);
    s.motion.scroll(-200, 0);
    s.step();
    s.motion.scroll(20, 0);
    const before = s.position().x;
    s.step();
    expect(s.position().x).toBeGreaterThan(before);
    expect(s.motion.stop()).toBe(true);
    const x = s.position().x;
    s.settle();
    expect(s.position().x).toBe(x);
  });
  it('does not coast after a pause or with reduced motion', () => {
    const s = setup();
    s.motion.begin();
    s.step();
    s.motion.drag(40, 0);
    s.step(100);
    s.motion.release();
    s.settle();
    expect(s.position().x).toBe(40);
    s.reduce();
    s.motion.scroll(50, 0);
    expect(s.position().x).toBe(90);
    s.motion.begin();
    s.step();
    s.motion.drag(20, 0);
    s.motion.release();
    s.settle();
    expect(s.position().x).toBe(110);
  });
});
