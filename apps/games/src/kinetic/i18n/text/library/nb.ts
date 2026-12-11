import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  families: {
    balls: 'Kuler',
    planks: 'Planker og skinner',
    blocks: 'Blokker og vekter',
    motors: 'Motorer og drivverk',
    linkages: 'Mekaniske ledd',
    electricity: 'Elektrisitet',
    air: 'Luft og magneter',
    targets: 'Mål og beholdere',
    toys: 'Leker',
  },
  notInMission: 'Ikke i dette oppdraget',
  left: forms('{n} igjen', '{n} igjen'),
  sceneLimit: 'Scenegrensen er nådd',
  dragCancelled: 'Plasseringen ble avbrutt fordi verkstedet eller forhåndsvisningen endret seg.',
} satisfies typeof en;
