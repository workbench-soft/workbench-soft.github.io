import type en from './en.ts';

export default {
  slowRun:
    'Simuleringen er satt på pause fordi enheten ikke henger med. Fortsett for å gå videre fra det lagrede steget.',
  otherMission:
    'Dette prosjektet bruker et annet oppdrag eller en annen fysikkversjon. Designet kan trygt eksporteres eller redigeres; velg et gjeldende oppdrag før du kjører.',
  fixedParts:
    'Dette designet passer ikke med oppdragets faste deler, inventar eller koblingsregler. Eksporter det eller velg et nytt oppdrag før du kjører.',
  incompatible: 'Den lagrede kjøringen er ikke kompatibel. Tegningen er intakt. Start en ny kjøring.',
  restoredPaused: 'Lokal kjøring gjenopprettet på pause ved siste sjekkpunkt.',
  notRestored:
    'Den lagrede kjøringen kunne ikke gjenopprettes. Tegningen er intakt; dupliser prosjektet for å starte på nytt.',
  reloadFirst: 'Last inn prosjektet på nytt eller dupliser det før du lagrer en ny kjøring.',
  otherTab: 'En annen fane lagret kjøringen for dette prosjektet. Last inn på nytt for å hente siste sjekkpunkt.',
  suspended: 'Simuleringen er satt på pause fordi fanen ble satt i dvale. Fortsett når du er klar.',
  changed: 'Simuleringen endret seg. Se over gjeldende tilstand og prøv igjen.',
  actionGone: 'Den simuleringshandlingen er ikke lenger tilgjengelig.',
  resetFirst: 'Tilbakestill denne kjøringen før du starter igjen.',
  switchGone: 'Den bryterhandlingen er ikke lenger tilgjengelig.',
  notSaved: 'Simuleringshandlingen kunne ikke lagres.',
  waitSaved: 'Vent til den lagrede simuleringshandlingen er ferdig.',
} satisfies typeof en;
