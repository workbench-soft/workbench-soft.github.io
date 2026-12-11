import type en from './en.ts';

export default {
  states: {
    pending: 'Venter på moderator',
    approved: 'Godkjent, synlig i fellesskapet',
    flagged: 'Skjult til videre gjennomgang',
    rejected: 'Avvist, ikke offentlig',
    withdrawn: 'Trukket tilbake, ikke offentlig',
  },
  summary: 'Publiser i fellesskapet',
  intro: 'Bare den valgte uforanderlige revisjonen blir gjennomgått. Private referanser og hint forblir private.',
  check: 'Sjekk status i fellesskapet',
  refresh: 'Oppdater status i fellesskapet',
  status: 'Status i fellesskapet: {state}',
  private: 'Privat, ikke sendt inn',
  expiry:
    'Gjennomgangsdata i fellesskapet utløper etter 30 dager. Sender du inn igjen etter det, starter en ny gjennomgang.',
  confirmLegend: 'Bekreft offentlig innsending',
  approvalNote: 'Ved godkjenning blir akkurat denne utfordringen, tittelen og beskrivelsen synlig for alle.',
  consent: 'Jeg har gått gjennom den offentlige teksten og vil sende inn denne revisjonen.',
  submit: 'Send til gjennomgang i fellesskapet',
  removeLegend: 'Fjern fra fellesskapet',
  withdrawNote:
    'Å trekke tilbake skjuler oppføringen med en gang. Fellesskapskopien og gjennomgangshistorikken slettes etter 30 dager. Utfordringer som alt er lastet ned, kan ikke hentes tilbake.',
  confirmWithdraw: 'Bekreft at oppføringen trekkes tilbake.',
  withdraw: 'Trekk tilbake oppføringen',
  checking: 'Sjekker publiseringsstatus…',
  updated: 'Publiseringsstatusen er oppdatert.',
  disabled: 'Publisering i fellesskapet er ikke slått på.',
  submitting: 'Sender revisjonen til gjennomgang…',
  received: 'Innsendingen er mottatt. Se gjeldende status nedenfor.',
  withdrawing: 'Trekker tilbake oppføringen…',
  withdrawn: 'Oppføringen er trukket tilbake. Den private revisjonen din er uendret.',
} satisfies typeof en;
