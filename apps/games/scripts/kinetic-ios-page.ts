import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { decodeView, VIEW_KEY } from '../src/kinetic/view-preferences.ts';
import type { Device } from './kinetic-ios-driver.ts';
import { reachable } from './kinetic-ios-reachable.ts';

/** The editor saves its camera 700 ms after the last touch, and a room confirms an edit in that time. */
export const settle = () => delay(1200);

export type Point = { x: number; y: number };

/** Page helpers on top of a device: find a control in the page, then touch it on the glass. */
export function iphonePage(device: Device) {
  let origin: Point = { x: 0, y: 0 };

  // Browser bars and rotation move the page on the screen, so a covering layer reports where one touch lands.
  async function calibrate() {
    await device.read(() => {
      const layer = document.createElement('div');
      layer.id = 'ios-calibration';
      layer.style.cssText = 'position:fixed;inset:0;z-index:2147483647;touch-action:none';
      layer.addEventListener('pointerdown', (event) => {
        const view = window.visualViewport!;
        layer.dataset.x = String((event.clientX - view.offsetLeft) * view.scale);
        layer.dataset.y = String((event.pageY - view.pageTop) * view.scale);
      });
      document.body.append(layer);
    });
    const probe = { x: 200, y: 250 };
    await device.touch([probe]);
    await delay(500);
    const landed = await device.read(() => {
      const layer = document.getElementById('ios-calibration');
      const { x, y } = layer?.dataset ?? {};
      layer?.remove();
      return x && y ? { x: Number(x), y: Number(y) } : null;
    });
    assert.ok(landed, 'A touch in the middle of Safari reaches the page');
    origin = { x: probe.x - landed.x, y: probe.y - landed.y };
    return origin;
  }

  async function touch(points: Point[], holdMs?: number) {
    const view = await device.read(() => {
      const { offsetLeft, pageTop, scale } = window.visualViewport!;
      return { offsetLeft, offsetTop: pageTop - scrollY, scale };
    });
    await device.touch(
      points.map(({ x, y }) => ({
        x: Math.round(origin.x + (x - view.offsetLeft) * view.scale),
        y: Math.round(origin.y + (y - view.offsetTop) * view.scale),
      })),
      holdMs,
    );
  }

  async function until<A extends unknown[]>(label: string, fn: (...args: A) => unknown, ...args: A) {
    const deadline = Date.now() + 45_000;
    while (Date.now() < deadline) {
      if (await device.read(fn, ...args)) return;
      await delay(250);
    }
    assert.fail('Timed out: ' + label);
  }

  /** The centre of a control that is on the visible screen and takes the touch there. */
  async function centre(selector: string) {
    // A player scrolls a panel to a control that is further down.
    if (!(await device.read(reachable, selector)))
      await device.read((name) => document.querySelector(name)?.scrollIntoView({ block: 'center' }), selector);
    await until(selector + ' is reachable', reachable, selector);
    const point = await device.read(reachable, selector);
    assert.ok(point);
    return point;
  }

  async function tap(selector: string) {
    await touch([await centre(selector)]);
    await delay(400);
  }

  /** Where a point of the machine lies in the page, by the saved camera. */
  async function boardPoint(point: Point) {
    await settle();
    const camera = decodeView(await device.read((key) => localStorage.getItem(key), VIEW_KEY));
    const box = await device.read(() => document.getElementById('board')!.getBoundingClientRect().toJSON() as DOMRect);
    assert.ok(camera);
    const x = box.x + box.width / 2 + (point.x - camera.x) * camera.scale;
    return { x, y: box.y + box.height / 2 + (point.y - camera.y) * camera.scale };
  }

  return { device, calibrate, touch, until, centre, tap, boardPoint };
}
export type IphonePage = ReturnType<typeof iphonePage>;
