import type en from './en.ts';

export default {
  summary: 'Ordne utvalget',
  selected: '{n} valgt. Tilkoblinger beholder de opprinnelige innstillingene og hvilelengdene.',
  align: 'Juster deler',
  alignNote: 'Juster to eller flere deler etter kantene eller midten av utvalget.',
  spaced: 'Jevnt fordelte sentre',
  horizontal: 'Vannrett',
  vertical: 'Loddrett',
  spacedNote: 'Velg minst tre deler. Første og siste senter blir stående.',
  rotationNote:
    'En rotasjon flytter hele utvalget samlet. Hvis en del havner utenfor arbeidsområdet, avvises hele handlingen.',
  cancelled: 'Utvalget er endret. Rotasjonen som ikke ble sendt, er avbrutt.',
  rotateLeft: 'Roter utvalget 15 grader mot klokken',
  rotateRight: 'Roter utvalget 15 grader med klokken',
  badAngle: 'Skriv inn en endelig desimalvinkel uten tusenskilletegn.',
  limited: 'Vinkelen er begrenset til {deg}°. ',
  angle: 'Roter med (grader)',
  rotate: 'Roter utvalget',
  rotateHelp:
    'Roterer rundt midten av utvalget. R: 15° med klokken; Shift+R: 15° mot klokken. Desimalvinkler er begrenset til −360°…360°. Dra det runde håndtaket på lerretet; hold Shift for steg på 15°. Esc avbryter.',
} satisfies typeof en;
