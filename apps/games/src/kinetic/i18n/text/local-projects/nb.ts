import type en from './en.ts';

export default {
  draftName: 'Lokalt utkast',
  draftChanged: 'Utkastet endret seg. Oppdater og prøv igjen.',
  limit: 'Grensen for lokale utkast er nådd. Eksporter og fjern et eldre utkast først.',
  closeTabs: 'Lukk andre Kinetic-faner, og åpne lokale prosjekter på nytt for å fullføre oppgraderingen av lagringen.',
  damaged: 'Prosjektdataene er skadet eller har en versjon som ikke støttes.',
  changedOrFailed: 'Prosjektet endret seg eller kunne ikke oppdateres. Oppdater og prøv igjen.',
  noRecovery: 'Ingen forsøkt endring å gjenopprette.',
  currentUnavailable: 'Gjeldende design er utilgjengelig.',
  projectChanged: 'Prosjektet endret seg. Oppdater og prøv igjen.',
  recovered: '{name} (gjenopprettet)',
  loading: 'Laster inn lokale prosjekter…',
  backupsUnavailable: 'Sikkerhetskopier av tegninger er utilgjengelige. Lokale prosjekter er fortsatt tilgjengelige.',
  storageUnavailable: 'Lagring for lokale prosjekter er utilgjengelig.',
  finishSaving: 'Vent til lagringen er ferdig eller gjenopprett den forsøkte endringen før du redigerer igjen.',
  savingFailed: 'Lokal lagring ble ikke fullført. Den forsøkte endringen finner du under Lokale prosjekter.',
  displayFailed: 'Det lagrede designet kunne ikke vises. Åpne det lokale prosjektet på nytt for å gjenopprette det.',
  finishContinue: 'Vent til lagringen er ferdig eller gjenopprett den forsøkte endringen før du fortsetter.',
  resetFirst: 'Tilbakestill simuleringen før du endrer tegningen.',
  opening: 'Åpner lokalt prosjekt…',
  localOnly: 'Bare lokalt',
  unavailable: 'Lokalt prosjekt utilgjengelig',
  chooseAnother: 'Velg eller gjenopprett et annet lokalt prosjekt. Ingen nettbasert verksted ble åpnet.',
  stayOnDevice:
    'Endringer og øvingsresultater blir på denne enheten. Eksporter en sikkerhetskopi for å beholde en ekstra kopi.',
  refreshFailed:
    'Dette lokale prosjektet kunne ikke oppdateres. Eksporter den lagrede kopien før du åpner det på nytt.',
  status: 'Lokalt prosjekt',
} satisfies typeof en;
