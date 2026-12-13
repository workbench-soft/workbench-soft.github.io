import type { WorkbenchNoticeText } from '../../../workbench-notice-copy.ts';

export default {
  connecting: 'Kobler til rommet. Prøv igjen når tilkoblingen er klar.',
  helpFailed: 'Hjelpen kunne ikke lastes. Sjekk tilkoblingen og åpne Hjelp igjen.',
  moveBeforeMode: 'Flytting avbrutt før simuleringsmodusen ble endret.',
  moveResized: 'Flytting avbrutt fordi arbeidsbenken endret størrelse.',
  offline: 'FRAKOBLET',
  fixLinks: 'RETT KOBLINGENE',
  phases: { edit: 'REDIGERING', running: 'KJØRER', paused: 'PAUSE', victory: 'FULLFØRT', timeout: 'TIDEN UTE' },
  run: 'Kjør maskinen',
  resume: 'Fortsett',
  runAgain: 'Kjør igjen',
  checkingProfile: 'Sjekker profilen…',
  profileUnavailable: 'Profilen er ikke tilgjengelig. Prøv igjen.',
  invalidShare: 'Skriv inn en gyldig oppdragslenke eller tilgangskode.',
} satisfies WorkbenchNoticeText;
