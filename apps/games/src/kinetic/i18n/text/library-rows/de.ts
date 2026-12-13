import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  families: {
    balls: 'Kugeln',
    planks: 'Bretter & Schienen',
    blocks: 'Blöcke & Gewichte',
    motors: 'Motoren & Antriebe',
    linkages: 'Mechanische Verbindungen',
    electricity: 'Elektrik',
    air: 'Luft & Magnete',
    targets: 'Ziele & Behälter',
    toys: 'Spielzeug',
  },
  notInMission: 'Nicht in dieser Mission',
  left: forms('Noch {n}', 'Noch {n}'),
  sceneLimit: 'Szenenlimit erreicht',
  dragCancelled: 'Platzieren abgebrochen, weil sich die Werkstatt oder die Vorschau geändert hat.',
} satisfies typeof en;
