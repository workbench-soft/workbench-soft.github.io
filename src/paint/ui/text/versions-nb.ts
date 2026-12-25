import type { VersionsCopy } from './versions-en';

export const nb: VersionsCopy = {
  current: 'Gjeldende versjon {0}.',
  help: 'Tjeneren må bekrefte alle endringer før du lagrer et kontrollpunkt eller gjenoppretter. Bare den forrige versjonen beholdes på tjeneren; eksporter for en varig kopi.',
  openHelp:
    'En tidligere versjon åpnes som skrivebeskyttet kopi for eksport, og du går ut av det aktive prosjektet. Åpne så det gjeldende bildet fra lagrede delte prosjekter.',
  checkpoint: 'Lagre et kontrollpunkt',
  checkpointConfirm: 'Lagre og tøm angrehistorikken',
  checkpointHelp:
    'Et kontrollpunkt beholder piksler og objekter og starter en ny delt versjon. Den delte historikken tømmes, og de andre må åpne prosjektet på nytt.',
  refresh: 'Oppdater forrige versjon',
  loading: 'Laster forrige versjon…',
  none: 'Det finnes ingen tidligere versjon på tjeneren.',
  beforeResize: 'Versjon {0}: før ny størrelse',
  beforeCheckpoint: 'Versjon {0}: før kontrollpunktet',
  beforeRestore: 'Versjon {0}: før gjenoppretting',
  version: 'Versjon {0}',
  size: '{0} × {1} piksler. Lag: {2}.',
  expires: 'Kopien på tjeneren utløper {0}.',
  open: 'Åpne forrige versjon for eksport',
  restore: 'Gjenopprett denne versjonen',
  restoreConfirm: 'Erstatt det delte bildet',
  restoreHelp:
    'Gjenoppretting erstatter det gjeldende delte bildet og tømmer den delte historikken. De andre må åpne den nye versjonen. Eksporter ventende endringer først.',
  delete: 'Slett kopien på tjeneren',
  deleteConfirm: 'Slett kopien for godt',
  deleteHelp:
    'Den forrige versjonen slettes for godt fra tjenesten. Eksporter den først. Det gjeldende bildet og lokale kopier beholdes.',
  draftView: 'Lagret utkast til erstatning · bare visning',
  versionView: 'Versjon {0} · bare visning',
  draftHelp:
    'Dette er erstatningen som er lagret på enheten, og tjeneren har et annet bilde. Tegning og endringer er slått av.',
  versionHelp: 'Denne tidligere kopien finnes bare i denne visningen. Tegning og endringer er slått av.',
  draftKeep: 'Eksporter kopien for å beholde den. Avstem så forespørselen i lagrede delte prosjekter.',
  versionKeep: 'Eksporter kopien for å beholde den. Åpne så det gjeldende bildet fra lagrede delte prosjekter.',
  draftResize: 'En ferdig erstatning etter ny størrelse er lagret atskilt fra originalbildet.',
  draftCheckpoint: 'En ferdig erstatning etter kontrollpunktet er lagret atskilt fra originalbildet.',
  draftRestore: 'En ferdig erstatning etter gjenoppretting er lagret atskilt fra originalbildet.',
  acknowledged: 'Tjenesten godtok erstatningen. Koble til igjen for å åpne den nye versjonen.',
  rejected:
    'Tjenesten godtok ikke forespørselen. Eksporter utkastet før du forkaster det. Etterpå kan du koble til det gjeldende prosjektet.',
  unconfirmed:
    'Svaret fra tjenesten er ikke bekreftet. Eksporter utkastet eller avstem forespørselen før du fjerner det.',
  blocked: 'Utkastet kan ikke sendes. Eksporter det før du forkaster det.',
  openDraft: 'Åpne utkastet for eksport',
  retry: 'Prøv erstatningen på nytt',
  retryConfirm: 'Send erstatningen',
  retryHelp:
    'Den samme erstatningen sendes på nytt. Er den alt godtatt, får du resultatet. Ellers erstatter den det delte bildet og tømmer historikken, men bare hvis den opprinnelige versjonen fortsatt gjelder.',
  discard: 'Forkast utkastet til erstatning',
  discardConfirm: 'Slett bare dette utkastet',
  discardRejected:
    'Bare den avviste forespørselen slettes. Eksporter begge kopiene først ved behov. Kopien av bildet på tjeneren beholdes; koble til igjen for å åpne det gjeldende bildet.',
  discardHelp:
    'Utkastet til erstatning slettes fra denne enheten. Eksporter det først. Originalbildet og ventende endringer beholdes.',
  savedHelp:
    'En kopi åpnes skrivebeskyttet og sender ikke noe bilde til tjenesten. Når du kobler til, sjekkes tilgangen, og ventende endringer kan sendes.',
  refreshSaved: 'Oppdater lagrede prosjekter',
  loadingSaved: 'Laster delte prosjekter…',
  noSaved: 'Ingen delte prosjekter er lagret på denne enheten.',
  access: 'Tilgangen er endret. Åpne en kopi for å ta vare på bildet før du blir med i en annen økt.',
  commit: 'Tjenesten avviste noen endringer. Åpne en kopi for å ta vare på dem.',
  network: 'Fikk ikke kontakt med tjenesten. Koble til igjen, eller åpne kopien.',
  storage: 'Den lokale lagringen meldte et problem. Eksporter en kopi av bildet som finnes.',
  generation:
    'Det delte prosjektet har fått en nyere versjon etter ny størrelse eller gjenoppretting. Denne kopien og endringene er lagt til side for eksport.',
  savedVersion: 'Lagret versjon {0}, gjeldende versjon {1}.',
  openOriginal: 'Åpne originalkopien for eksport',
  openCached: 'Åpne kopien for eksport',
  retryChanges: 'Koble til og prøv endringene på nytt',
  reconnect: 'Koble til prosjektet',
  openCurrent: 'Åpne det gjeldende delte prosjektet',
  openCurrentConfirm: 'Åpne gjeldende versjon',
  openCurrentHelp:
    'Det nyeste bildet fra tjeneren åpnes i en egen økt. Denne kopien, ventende endringer og utkastet kan fortsatt eksporteres. Endringene blir ikke sendt.',
  forget: 'Glem prosjektet på denne enheten',
  forgetConfirm: 'Slett kopien og ventende endringer',
  forgetHelp:
    'Kopien, ventende endringer og utkastet slettes fra denne enheten. Eksporter kopier først. Prosjektet på tjeneren er uendret.',
};
