import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  families: {
    balls: 'Billes',
    planks: 'Planches et rails',
    blocks: 'Blocs et poids',
    motors: 'Moteurs et entraînements',
    linkages: 'Liaisons mécaniques',
    electricity: 'Électricité',
    air: 'Air et aimants',
    targets: 'Cibles et conteneurs',
    toys: 'Jouets',
  },
  notInMission: 'Pas dans cette mission',
  left: forms('{n} restant', '{n} restants'),
  sceneLimit: 'Limite de la scène atteinte',
  dragCancelled: 'Placement annulé, car l’atelier ou l’aperçu a changé.',
} satisfies typeof en;
