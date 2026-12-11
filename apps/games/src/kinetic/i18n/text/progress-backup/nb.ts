import type { ProgressBackupText } from '../../../progress-backup-copy.ts';

export default {
  checking: 'Sjekker lagret fremgang…',
  failed: 'Handlingen med fremgangen mislyktes.',
  roomRemains: '{message} Fremgangen i rommet er fortsatt tilgjengelig.',
  interrupted: 'En avbrutt import kan prøves på nytt. Bekreft for å fullføre sammenslåingen.',
  ready: 'Sikkerhetskopier av fremgang er klare.',
  recoveryUnavailable: 'Kan ikke gjenopprette lagret fremgang. Sjekk lagringen på enheten og prøv igjen.',
  importUnfinished: 'Importen av fremgang er ikke ferdig. Løs lagringsfeilen og prøv igjen: {error}',
  storageUnavailable: 'lagring ikke tilgjengelig',
  someRemain: 'Noe lokal fremgang kan være igjen. {error}',
  retryStorage: 'Sjekk lagringen på enheten og prøv igjen.',
  noLocks:
    'Denne nettleseren kan ikke samordne sletting av fremgang mellom faner. Oppdater nettleseren og prøv igjen. Eksporter fremgang og prosjekter før du sletter nettstedsdata i nettleserinnstillingene.',
  invalidBackup: 'Sikkerhetskopien av fremgang støttes ikke eller er ugyldig',
  invalidCompletions: 'Ugyldige fullførte oppdrag i sikkerhetskopien',
  invalidMissionVersion: 'Ugyldig oppdragsversjon i sikkerhetskopien',
  duplicateResult: 'Dobbelt kampanjeresultat',
  tooLarge: 'Sikkerhetskopien av fremgang er større enn 5 MB',
  pendingImport: 'Fullfør den ventende importen av fremgang før du importerer en ny fil.',
  invalidMission: 'Ugyldig fullført oppdrag',
  invalidVersions: 'Ugyldige fullføringsversjoner',
  invalidVersion: 'Ugyldig fullføringsversjon',
  duplicateVersion: 'Dobbel fullføringsversjon',
  mismatchedMission: 'Fullførte oppdrag stemmer ikke overens',
  invalidLegacy: 'Ugyldig gammel kampanjehistorikk',
} satisfies ProgressBackupText;
