import { defineCopy, fill } from './i18n/define.ts';
import { connectionLangsA } from './i18n/custom-connection-langs-a.ts';
import { connectionLangsB } from './i18n/custom-connection-langs-b.ts';
import { connectionLangsC } from './i18n/custom-connection-langs-c.ts';

const en = {
  wires: 'Wires',
  transmissions: 'Gears and belts',
  ropes: 'Ropes and hoists',
  springs: 'Springs',
  welds: 'Rigid joints',
  hoses: 'Air hoses',
  budgetLegend: 'Connection budget',
  budgetHelp: 'The reference uses {count} connections. Players may place each kind up to its budget.',
  customize: 'Raise the connection budget',
  kindBudget: '{kind} budget',
  legend: 'Connections',
  used: '{kind}: {used} of {budget}',
  first: 'First part',
  second: 'Second part',
  choose: 'Choose a part',
  connect: 'Connect parts',
  item: 'Connection {n}: {from} to {to}',
  remove: 'Remove connection {n}',
  none: 'No connections yet.',
};
export type ConnectionText = { [K in keyof typeof en]: string };

const resolve = defineCopy('custom-connections', en, { ...connectionLangsA, ...connectionLangsB, ...connectionLangsC });

/** Text for connection budgets in the draft editor and connection placement in the player. */
export function connectionCopy(locale?: string) {
  const text = resolve(locale);
  const format = (label: keyof ConnectionText, values: Record<string, string | number>) => fill(text[label], values);
  return { ...text, format };
}
