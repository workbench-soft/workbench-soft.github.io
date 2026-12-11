import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
    'Lokale prosjekter bruker lagrede versjoner. Åpne Lokale prosjekter for å gjenopprette en tidligere versjon.',
  reconnect: 'Koble til på nytt for å bruke den lagrede redigeringshistorikken.',
  membership: 'Redigeringshistorikk krever medlemskap i rommet.',
  viewer: 'Medlemmer med bare visning kan ikke angre eller gjøre om endringer.',
  runBlocked: 'Vent på den lagrede simuleringshandlingen før du bruker historikken.',
  reset: 'Tilbakestill simuleringen før du angrer eller gjør om.',
  unsupported: 'Angre og gjør om er ikke tilgjengelig i dette rommet. Koble til på nytt for å sjekke.',
  storageError: 'Lokal redigeringslagring er utilgjengelig. Last inn på nytt før du bruker historikken.',
  storageLoading: 'Åpner lokal redigeringslagring før du bruker historikken.',
  pending: 'Vent til den ventende endringen er bekreftet før du bruker historikken.',
  waiting: 'Venter på den lagrede redigeringshistorikken din.',
  undo: 'Angre',
  redo: 'Gjør om',
  nothingUndo: 'Ingenting å angre i den lagrede historikken.',
  nothingRedo: 'Ingenting å gjøre om i den lagrede historikken.',
  limitsUndo: 'Angre kan ikke gjenopprette denne endringen innenfor scenens grenser.',
  limitsRedo: 'Gjør om kan ikke gjenopprette denne endringen innenfor scenens grenser.',
  changedUndo: 'Angre er utilgjengelig fordi disse delene eller koblingene er endret.',
  changedRedo: 'Gjør om er utilgjengelig fordi disse delene eller koblingene er endret.',
  undoSteps: forms('{n} angresteg', '{n} angresteg'),
  redoSteps: forms('{n} gjør om-steg', '{n} gjør om-steg'),
  title: 'Redigeringshistorikken din',
  changed: 'Den lagrede historikken endret seg. Se over siste handling før du prøver igjen.',
} satisfies typeof en;
