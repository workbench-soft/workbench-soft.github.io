// Scene helpers shared by the G11 tests.
import { bodies, type Link, type Part } from './machine.ts';
import { step } from './machine-physics.ts';

export const at = (id: string, kind: Part['kind'], x: number, y: number, extra: Partial<Part> = {}): Part => ({
  id,
  kind,
  x,
  y,
  a: 0,
  ...extra,
});
export const link = (from: string, to: string, type: Link['type'], length = 0): Link => ({
  id: from + to,
  from,
  to,
  type,
  length,
});
export function run(parts: Part[], ticks: number, links: Link[] = []) {
  const items = bodies({ parts, links });
  for (let tick = 0; tick < ticks; tick++) step(items, links);
  return items;
}
export type Run = ReturnType<typeof run>;
export const find = (items: Run, id: string) => items.find((item) => item.id === id)!;
export const floor = at('floor', 'longBeam', 400, 470);
