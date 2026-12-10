import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/port-reasons/ru.ts';
import de from './i18n/text/port-reasons/de.ts';
import fr from './i18n/text/port-reasons/fr.ts';
import es from './i18n/text/port-reasons/es.ts';
import zh from './i18n/text/port-reasons/zh.ts';
import ja from './i18n/text/port-reasons/ja.ts';
import ko from './i18n/text/port-reasons/ko.ts';
import nb from './i18n/text/port-reasons/nb.ts';

const en = {
  reconnect: 'Reconnect before changing connections.',
  viewer: 'View-only participants can inspect ports but cannot change connections.',
  reset: 'Reset the simulation before changing connections.',
  control: 'Resolve the pending simulation control before changing connections.',
  localSaving: 'Wait for the local project to finish saving.',
  localRecover: 'Recover or reopen the local project before changing connections.',
  protocol: 'Room edit protocol is unavailable. Reconnect before changing connections.',
  storageError: 'Local edit storage is unavailable. Reload before changing connections.',
  storageOpening: 'Opening local edit storage before changing connections.',
  pending: 'Wait for the pending edit before changing connections.',
  group: 'Select one part to choose its ports and connections.',
  channelMismatch: '{first} and {second} use different connector types. Choose matching ports.',
  sameDirection:
    'These ports have the same direction. Choose an output with an input, or an anchor with a movable load.',
  automaticPair: 'This pair uses {pair}. Choose the offered ports, or change the parts or spacing.',
  hoistLoad: 'A hoist needs a movable load. Choose a ball, crate or another loose body.',
  moveLoad: 'Move the load into range. {rule}',
  mountLoad: 'A rigid mount needs a movable load. Choose a loose body, not another mount or fixed part.',
  anchorLoad: 'A rope anchor needs a movable load. Choose a loose body, not another anchor.',
  driveSpacing: 'Adjust the drive spacing. {rule}',
  driveMatch:
    'Drive ports must match. Connect a gear to another gear or rack, or a belt pulley to another belt pulley.',
  airPorts: 'Choose AIR OUT and AIR IN, then move the parts within range. {rule}',
  signalPorts:
    'Signal parts need a Signal OUT and an IN, SET or RESET input. Choose their signal ports and a compatible part.',
  bothFixed: 'Both parts are fixed. A spring needs at least one movable body.',
  suspension: 'This suspension port needs a movable load. Choose a loose body and its body spring point.',
  noPart: 'Choose an existing part and port before connecting.',
  samePart: 'Choose a different part, or cancel this connection.',
  linkLimit: 'The scene has reached its connection limit. Remove a connection before adding another.',
  pairExists: 'These parts already have a connection. Select that connection below to inspect or remove it.',
  allowance:
    'The mission allowance for this connector is used up. Remove a connection of this type or choose another design.',
  reserved:
    'An existing connection reserves this endpoint. Inspect its connections and free the endpoint before retrying.',
  full: '{port} is full. Remove one of its existing connections or choose another port.',
  signalCycle: 'This signal path would create a combinational cycle. Break the loop or use a tick register.',
  driveCycle: 'This drive would close a constrained loop. Remove a drive connection before joining these components.',
  airCycle: 'This air hose would create a pressure cycle. Break the return path or choose another inlet.',
  cableTaken: 'That load already belongs to a rope or hoist. Disconnect its current cable before attaching a hoist.',
};

export type PortReasonsText = typeof en;

/** Why a port connection cannot be made, and what to do instead. */
export const portReasonsCopy = defineCopy('port.reasons', en, { ru, de, fr, es, zh, ja, ko, nb });
