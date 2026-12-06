import type { Blueprint } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { part } from './machine-puzzle-builder.ts';

export function reversibleFixture(length = 160): Blueprint {
  const design: Blueprint = {
    parts: [
      part('winch', 'reversibleWinch', 480, 100),
      part('load', 'ball', 480, 100 + length),
      { ...part('switch', 'manualSwitch', 700, 100), switchOn: false },
    ],
    links: [],
  };
  for (const [from, to] of [
    ['winch', 'load'],
    ['switch', 'winch'],
  ]) {
    if (!applyEdit(design, -1, { t: 'link', from, to }, () => from + to)) throw Error('Invalid winch fixture');
  }
  return design;
}
