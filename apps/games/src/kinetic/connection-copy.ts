import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/connection/ru.ts';
import de from './i18n/text/connection/de.ts';
import fr from './i18n/text/connection/fr.ts';
import es from './i18n/text/connection/es.ts';
import zh from './i18n/text/connection/zh.ts';
import ja from './i18n/text/connection/ja.ts';
import ko from './i18n/text/connection/ko.ts';
import nb from './i18n/text/connection/nb.ts';

/** Part connection and room connection text: link notices, connect labels, target guidance and reconnect status. */
const en = {
  allowancesRemove: 'All connector allowances are used. Remove a connection before adding another.',
  allowances: 'All connector allowances are used.',
  addAnother: 'Add another part before connecting.',
  cancelled: 'Connection cancelled.',
  selected: '{part} selected. Choose the second part.',
  chooseSecond: 'Choose the second part.',
  wire: 'Signal wire connected.',
  wireTo: 'Signal wire connected to {port}.',
  hose: 'Air hose connected: AIR OUT to AIR IN.',
  gear: 'Gears meshed.',
  rack: 'Rack and pinion connected.',
  belt: 'Drive belt connected.',
  rope: 'Rope connected. Its maximum length is fixed.',
  hoist: 'Hoist side connected. Connect a load to the other side as well.',
  weld: 'Rigid joint connected.',
  spring: 'Spring connected.',
  cancelLabel: 'Cancel connection',
  connectFirst: 'Connect to first part',
  connectSelected: 'Connect selected part',
  first: 'First: {part}. Choose a compatible second part.',
  noTargets: 'No compatible parts yet. Add a matching part or adjust its spacing.',
  ready: '✓ Ready to connect: {n}.',
  readyPorts: '✓ Ready to connect: {n}. ◇ Choose a port in Inspector → Connections: {m}.',
  membership: 'Membership unavailable',
  offline: 'Offline — waiting for network',
  reconnecting: 'Reconnecting…',
  synchronizing: 'Synchronizing…',
  identityChanged: 'Room identity changed. Reload to recover your session.',
  identityUnverified: 'Room identity could not be verified. Reload to try again.',
  moveLost: 'Move cancelled after losing the connection. Reconnect before editing.',
};
export type ConnectionText = {
  allowancesRemove: string;
  allowances: string;
  addAnother: string;
  cancelled: string;
  selected: string;
  chooseSecond: string;
  wire: string;
  wireTo: string;
  hose: string;
  gear: string;
  rack: string;
  belt: string;
  rope: string;
  hoist: string;
  weld: string;
  spring: string;
  cancelLabel: string;
  connectFirst: string;
  connectSelected: string;
  first: string;
  noTargets: string;
  ready: string;
  readyPorts: string;
  membership: string;
  offline: string;
  reconnecting: string;
  synchronizing: string;
  identityChanged: string;
  identityUnverified: string;
  moveLost: string;
};

export const connectionCopy = defineCopy('connection', en, { ru, de, fr, es, zh, ja, ko, nb });
