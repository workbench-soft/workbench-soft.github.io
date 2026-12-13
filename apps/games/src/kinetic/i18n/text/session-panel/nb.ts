import type { SessionPanelText } from './en.ts';

/** Norwegian text for `session-panel-copy.ts`. */
export default {
  undo: 'Angre',
  redo: 'Gjør om',
  retained: {
    one: '{n} avvist endring er lagret lokalt.',
    few: '{n} avviste endringer er lagret lokalt.',
    many: '{n} avviste endringer er lagret lokalt.',
    other: '{n} avviste endringer er lagret lokalt.',
  },
  noneSaved: 'Ingen avviste endringer er lagret.',
  readFailed: 'Kunne ikke lese lagrede endringer. Prøv igjen.',
  rejectedTitle: 'Lagrede avviste endringer',
  loading: 'Laster…',
  load: 'Last inn endringer',
  chooseSaved: 'Velg lagret endring',
  chooseEdit: 'Velg en endring',
  historyAction: 'lagret historikkhandling',
  connectionOrPart: 'kobling eller del',
  reviewHistory: 'Se over historikkhandling',
  reviewRetry: 'Se over og prøv igjen',
  original: 'Opprinnelige endringsdata (merk og kopier for å beholde en sikkerhetskopi)',
  speedSummary: '{speed}×, simuleringsfart og tid',
  timing: 'Simuleringstid',
  speed: 'Simuleringsfart',
  quarter: 'Kvart fart',
  half: 'Halv fart',
  normal: 'Normal fart',
  double: 'Dobbel fart',
  physics: 'Fysikken går alltid med 60 faste steg per simuleringssekund.',
  stepHelp:
    'Steg går 1/60 sekund fram i pause. Kjøringer stopper etter 120 aktive eller simulerte sekunder. Tilbakestill går tilbake til redigering i 1× fart.',
  notice: 'Verkstedvarsel',
  openAria: 'Åpne delt oppdrag',
  sharedIntro: 'Åpne et bekreftet egendefinert oppdrag uten konto. Forsøket ditt blir på denne enheten.',
  linkLabel: 'Tilgangslenke eller kode til oppdraget',
  open: 'Åpne delt oppdrag',
  secretNote:
    'Hvis en lenke ble åpnet her, er hemmeligheten fjernet fra adressefeltet. Ta vare på den opprinnelige lenken for å åpne igjen.',
} satisfies SessionPanelText;
