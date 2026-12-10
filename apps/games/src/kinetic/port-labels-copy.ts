import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/port-labels/ru.ts';
import de from './i18n/text/port-labels/de.ts';
import fr from './i18n/text/port-labels/fr.ts';
import es from './i18n/text/port-labels/es.ts';
import zh from './i18n/text/port-labels/zh.ts';
import ja from './i18n/text/port-labels/ja.ts';
import ko from './i18n/text/port-labels/ko.ts';
import nb from './i18n/text/port-labels/nb.ts';

const en = {
  ports: {
    'signal-in': 'Signal IN',
    'signal-out': 'Signal OUT',
    set: 'SET input',
    reset: 'RESET input',
    axle: 'Axle',
    rack: 'Rack teeth',
    'rope-anchor': 'Rope anchor',
    'rope-load': 'Rope load',
    hoistLeft: 'Left hoist port',
    hoistRight: 'Right hoist port',
    spring: 'Body spring point',
    'spring-anchor': 'Suspension anchor',
    'air-in': 'AIR IN',
    'air-out': 'AIR OUT',
    'weld-mount': 'Rigid mount',
    'weld-load': 'Rigid load point',
  },
  channels: {
    wire: 'signal',
    gear: 'gear',
    belt: 'belt',
    rope: 'rope',
    pneumatic: 'pneumatic',
    spring: 'spring',
    weld: 'weld',
  },
  used: '{used}/{capacity} used',
  automatic: 'Automatic connection',
  distance: '{direction}Distance {distance} px. {rule}',
  choosePort: 'Choose a port, then start a connection. Automatic keeps the existing connector choice.',
  noTargets:
    'No compatible destinations in this scene. Choose another source port, add a matching part, or adjust its spacing.',
  firstPart: 'First part',
  selectedPart: 'Selected part',
  noSnap: 'No valid nearby drive snap. Review the selected parts and spacing.',
  snapSent: 'Drive spacing change sent. Connect the ports after the move is saved.',
  hoistRange: '{port}: load at least 40 px below, within 32 px horizontally; rope 40–480 px.',
  gearRange: 'Gear centres: {min}–{max} px.',
  beltRange: 'Pulley centres: {min}–{max} px.',
  rackRange: 'Rack: within {reach} px along its axis; tooth spacing {spacing} ± 5 px.',
  airRange: 'Air hose: at most {max} px; AIR OUT to AIR IN.',
  wireRange: 'Signal wire: OUT to IN; no distance limit.',
  ropeRange: 'Rope: 40–480 px between anchor and movable load.',
  weldRange: 'Rigid joint: 12–{reach} px between mount and movable load.',
  springRange: 'Spring: no distance limit; rest length is at least 12 px.',
};

export type PortLabelsText = typeof en;

/** Port names, connector ranges and connection hints in the inspector and on the canvas. */
export const portLabelsCopy = defineCopy('port.labels', en, { ru, de, fr, es, zh, ja, ko, nb });
