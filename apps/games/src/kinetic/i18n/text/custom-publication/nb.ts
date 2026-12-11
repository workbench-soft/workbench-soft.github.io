import type en from './en.ts';

export default {
  unavailable: 'Verifisering av private oppdrag er midlertidig utilgjengelig.',
  retry: 'Sjekk tilgjengeligheten på nytt',
  summary: 'Verifiser og lagre en privat oppdragsrevisjon',
  intro:
    'Eksporter utkastet til det private oppdraget, løs spillerutfordringen og eksporter forsøket ditt. Send begge filene til den gjeldende profilen din, så verifiserer serveren dem. Referansen lagres privat og deles ikke med andre spillere.',
  legend: 'Oppdrag og ferdig konstruksjon',
  draft: 'Utkastfil for privat oppdrag',
  attempt: 'Eksportert forsøksfil',
  submit: 'Verifiser og lagre i profilen min',
  stop: 'Slutt å vente',
  revisionId: 'ID for verifisert privat revisjon',
  note: 'Dette lagrer en privat revisjon som ikke kan endres. Den deles ikke automatisk og gir ikke kampanjepoeng.',
  checking: 'Sjekker de to oppdragsfilene…',
  replaying: 'Serveren spiller av forsøket ditt…',
  exists: 'Den verifiserte revisjonen finnes allerede.',
  saved: 'Verifisert privat revisjon lagret.',
  stopped: 'Sluttet å vente. Serveren kan fortsatt fullføre verifiseringen; prøv igjen etter pausen.',
} satisfies typeof en;
