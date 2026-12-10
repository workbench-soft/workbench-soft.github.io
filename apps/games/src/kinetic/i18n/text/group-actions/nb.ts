import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  notReadyLocal: 'Det lokale prosjektet er ikke klart. Åpne det på nytt før du redigerer dette utvalget.',
  reconnect: 'Koble til på nytt for å duplisere eller slette dette utvalget.',
  reset: 'Tilbakestill simuleringen før du dupliserer eller sletter et utvalg.',
  localSaving: 'Vent til det lokale prosjektet er lagret før du redigerer dette utvalget.',
  localRecover: 'Gjenopprett eller åpne dette lokale prosjektet på nytt før du redigerer dette utvalget.',
  membership: 'Gruppehandlinger krever medlemskap i rommet.',
  viewer: 'Medlemmer med bare visning kan ikke duplisere eller slette et utvalg.',
  unsupported: 'Gruppehandlinger er ikke tilgjengelige i dette rommet. Koble til på nytt for å sjekke.',
  storageError: 'Lokal redigeringslagring er utilgjengelig. Last inn på nytt før du redigerer dette utvalget.',
  storageLoading: 'Åpner lokal redigeringslagring før du redigerer dette utvalget.',
  pending: 'Vent til den ventende endringen er bekreftet før du redigerer dette utvalget.',
  selectTwo: 'Velg minst to eksisterende deler du kan redigere. Låste oppdragsdeler kan ikke endres.',
  duplicateHint: 'Dupliser alle valgte deler og de interne koblingene deres.',
  deleteHint: 'Slett alle valgte deler og alle koblingene deres.',
  duplicatingLocal: 'Dupliserer utvalget. Kopiene velges når det lokale prosjektet er lagret.',
  deletingLocal: 'Sletter utvalget. Venter på at det lokale prosjektet lagres.',
  duplicatingRoom: 'Dupliserer utvalget. Kopiene velges når rommet bekrefter endringen.',
  deletingRoom: 'Sletter utvalget. Venter på at rommet bekrefter endringen.',
  duplicated: forms(
    'Duplisert {n} del. Rommet bekreftet endringen.',
    'Duplisert {n} deler. Rommet bekreftet endringen.',
  ),
  moveCancelled: 'Gruppeflytting avbrutt fordi en valgt del eller simuleringen endret seg.',
  moveUnavailable: 'Gruppeflytting krever et tilkoblet rom du kan redigere. Tilbakestill simuleringen for å redigere.',
} satisfies typeof en;
