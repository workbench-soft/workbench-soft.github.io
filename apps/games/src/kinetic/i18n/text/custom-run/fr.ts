import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  checking: 'Vérification des appuis à proximité…',
  simulating: 'Simulation de ta construction…',
  solved: forms('Résolu en local en {n} tick !', 'Résolu en local en {n} ticks !'),
  trivial: 'Défi invalide : la scène de départ gagne déjà.',
  missed: 'Objectif non atteint. Ajuste ta construction et réessaie.',
  cancelled: 'Simulation annulée. Ta construction n’a pas changé.',
  autoSave: 'Les modifications sont enregistrées automatiquement sur cet appareil.',
  savingRecovery: 'Enregistrement de la récupération…',
  recoverySaved: 'Récupération enregistrée sur cet appareil.',
  notSaved: 'Récupération non enregistrée. {detail}',
} satisfies typeof en;
