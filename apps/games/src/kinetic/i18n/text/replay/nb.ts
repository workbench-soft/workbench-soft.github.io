import type { ReplayPlayerText } from './index.ts';

const nb: ReplayPlayerText = {
  launcher: {
    title: 'Reprise av kjøringer',
    description: 'Ta opp en pauset kjøring, spol gjennom tidslinjen og lagre eller eksporter reprisen.',
    capture: 'Ta opp reprise',
    library: 'Åpne reprisebiblioteket',
    opening: 'Åpner reprisestudioet…',
    ready: 'Klar til å ta opp gjeldende kjøring.',
    reconnect: 'Koble til på nytt før du tar opp en reprise.',
    unavailable: 'Opptak av reprise er ikke tilgjengelig i dette rommet.',
    pause: 'Sett simuleringen på pause for å ta opp kjøringen.',
    run: 'Start maskinen eller gå ett steg før du tar opp en reprise.',
    saving: 'Vent til simuleringen er lagret.',
  },
  playback: {
    preview: 'Skrivebeskyttet forhåndsvisning av reprisen',
    canvas: 'Forhåndsvisning av maskinen',
    fit: 'Tilpass gjeldende bilde',
    zoomIn: 'Zoom inn',
    zoomOut: 'Zoom ut',
    zoomInLabel: 'Zoom inn på reprisen',
    zoomOutLabel: 'Zoom ut av reprisen',
    help: 'Dra for å panorere. Med fokus på visningen: piler panorerer, +/− zoomer, F tilpasser. Tidslinjen støtter piltaster, Home og End.',
    physics:
      'Fysikken gjengis med 60 faste steg per sekund. Bevegelse interpoleres fra 15 prøver per sekund; signaler beholder sin siste tilstand.',
    position: 'Posisjon i reprisen',
    play: 'Spill av',
    pause: 'Pause',
    start: 'Til start',
    previous: '−4 steg',
    next: '+4 steg',
    previousLabel: '−4 steg, forrige prøve',
    nextLabel: '+4 steg, neste prøve',
    speed: 'Avspillingshastighet',
    timelineText: '{now} sekunder av {end} sekunder',
    clockText: '{now} / {end} s · steg {tick}',
  },
};
export default nb;
