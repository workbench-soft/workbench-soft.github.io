import { afterEach, expect, it, vi } from 'vitest';
import { setup } from './manual-guides-fixture';

afterEach(() => vi.unstubAllGlobals());

it('deduplicates rounded coordinates and avoids unchanged render writes', () => {
  const { nodes, guides, view } = setup();
  expect(guides.add('x', 15.4)).toBe(true);
  expect(guides.add('x', 15.2)).toBe(true);
  expect(guides.add('y', 25)).toBe(true);
  expect(guides.add('y', 81)).toBe(false);
  expect(guides.add('x', NaN)).toBe(false);
  expect(guides.add('invalid', 10)).toBe(false);
  expect(nodes).toHaveLength(2);
  expect(nodes[0].style.left).toBe('30px');
  expect(nodes[0].setAttribute).toHaveBeenCalledWith('aria-hidden', 'true');
  guides.render();
  const before = nodes.map((node) => node.writes());
  guides.render();
  expect(nodes.map((node) => node.writes())).toEqual(before);
  Object.assign(view, { zoom: 3, width: 10, visible: false });
  guides.render();
  expect(nodes[0].style.left).toBe('45px');
  expect(nodes.every((node) => node.hidden)).toBe(true);
  expect(guides.values()).toEqual({ x: [], y: [25] });
  guides.clear();
  expect(guides.values()).toEqual({ x: [], y: [] });
  for (const node of nodes) expect(node.remove).toHaveBeenCalledOnce();
});

it('reserves one pointer and commits only a completed ruler drag', () => {
  const { nodes, guides, view, x, y } = setup();
  view.busy = true;
  x.fire('pointerdown');
  expect(nodes).toHaveLength(0);
  view.busy = false;
  x.fire('pointerdown');
  expect(x.capture).toHaveBeenCalledWith(1);
  y.fire('pointerdown');
  expect(nodes).toHaveLength(1);
  x.fire('pointermove', { pointerId: 2, clientX: 70 });
  expect(nodes[0].style.left).toBe('40px');
  x.fire('pointermove', { clientX: 70 });
  expect(nodes[0].style.left).toBe('60px');
  x.fire('pointercancel');
  expect(nodes[0].remove).toHaveBeenCalledOnce();
  y.fire('pointerdown');
  y.fire('lostpointercapture');
  expect(guides.values()).toEqual({ x: [], y: [] });
  x.fire('pointerdown');
  x.fire('pointerup', { clientX: 70 });
  expect(guides.values()).toEqual({ x: [30], y: [] });
});
