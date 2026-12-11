import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/signal-status/ru.ts';
import de from './i18n/text/signal-status/de.ts';
import fr from './i18n/text/signal-status/fr.ts';
import es from './i18n/text/signal-status/es.ts';
import zh from './i18n/text/signal-status/zh.ts';
import ja from './i18n/text/signal-status/ja.ts';
import ko from './i18n/text/signal-status/ko.ts';
import nb from './i18n/text/signal-status/nb.ts';

const en = {
  buttonHigh: 'Button: pulse HIGH',
  buttonLow: 'Button: LOW · press during Run or Pause',
  switch: 'Switch: {state} · initial state',
  on: 'ON',
  off: 'OFF',
  signal: 'Signal: {state}',
  contact: 'contact active',
  noContact: 'no contact',
  loadAbove: 'load ≥ {mass} kg',
  loadBelow: 'load below {mass} kg',
  tipped: 'rocker tipped',
  rest: 'rocker at rest',
  pressed: 'limit pressed',
  released: 'limit released',
  winch: 'Winch: {state}',
  spoolHeld: 'disconnected · spool held',
  reelIn: 'reeling in',
  payOut: 'paying out',
  set: 'SET',
  reset: 'RESET',
  disconnected: 'disconnected',
  high: 'high',
  low: 'low',
  outputOnTitle: 'Output on',
  outputOffTitle: 'Output off',
  connectInput: 'connect input',
  outputOn: 'output on',
  outputOff: 'output off',
  previousTick: 'previous tick',
  beamLatched: 'beam latched',
  waitingBeam: 'waiting for beam crossing',
  release: 'Release input: {level} · gate remains released until Reset',
  connectSource: 'disconnected · connect a source',
  powered: 'powered',
  inputLow: 'input low',
  inputOn: 'input on',
  inputOff: 'input off',
  timing: 'timing',
  seconds: '{n} s',
  connectTwo: 'connect two inputs',
  connectOne: 'connect one input',
  inputsActive: '{count} / {total} inputs active',
  active: 'active',
  waiting: 'waiting',
};

export type SignalStatusText = typeof en;

/** Live signal state shown in the inspector for buttons, sensors, gates, timers and winches. */
export const signalStatusCopy = defineCopy('signal.status', en, { ru, de, fr, es, zh, ja, ko, nb });
