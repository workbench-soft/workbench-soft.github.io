import type en from './en.ts';

export default {
  offlineUnsupported:
    'Denne nettleseren kan ikke åpne prosjekter på nytt uten nett. Eksporter prosjekter for å beholde en sikkerhetskopi.',
  offlinePreparing: 'Forbereder filer for prosjekter uten nett…',
  offlineNotReady: 'Filene for bruk uten nett er ikke klare. La siden være åpen eller prøv igjen på nett.',
  offlinePending:
    'En oppdatering for bruk uten nett venter. Lukk Kinetic-faner og åpne på nytt på nett for å fullføre den.',
  offlineReady: 'Lokale prosjekter kan åpnes og kjøres uten nett.',
  offlineIncomplete: 'Filene for bruk uten nett er ufullstendige. Åpne på nytt på nett for å forberede dem.',
  offlineFailed: 'Filene for bruk uten nett kunne ikke lagres. Eksport av lokale prosjekter er fortsatt tilgjengelig.',
  rejected: 'Endringen ble avvist. Den opprinnelige endringen ble beholdt lokalt.',
  storageReload:
    'Lokal redigeringslagring er utilgjengelig. Last inn på nytt for å gjenopprette ventende endringer før du redigerer igjen.',
  resetFirst: 'Tilbakestill simuleringen før du endrer tegningen.',
  waitRun: 'Vent til den lagrede simuleringshandlingen er ferdig før du endrer verkstedet.',
  otherTab: 'En annen fane har en ventende endring. Prøv igjen etter synkronisering.',
  storageError: 'Lokal redigeringslagring er utilgjengelig. Last inn på nytt før du redigerer.',
  protocol: 'Rommets redigeringsprotokoll er utilgjengelig. Koble til på nytt før du redigerer.',
  waiting: 'Venter på lokal kommandolagring eller forrige endring. Prøv igjen.',
  notQueued: 'Endringen kunne ikke legges i kø. Se over endringen og prøv igjen.',
} satisfies typeof en;
