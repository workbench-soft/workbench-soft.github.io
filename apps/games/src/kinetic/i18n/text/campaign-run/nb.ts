import type en from './en.ts';

export default {
  bestResult: 'Beste øvingsresultat',
  bestRun: 'Beste øvingskjøring: {s} sekunder. Færrest deler rangeres først; tiden avgjør ved likhet.',
  noParts: 'Ingen deler plassert av spilleren.',
  personal: 'Disse resultatene er personlige. Rommet verifiseres av serveren.',
  saved: 'Sjekkpunktet er lagret på denne enheten.',
  saveFailed: 'Kunne ikke lagre sjekkpunktet.',
  summary: 'Forsøk og lagret design',
  attempts: {
    one: '{n} forsøk registrert',
    few: '{n} forsøk registrert',
    many: '{n} forsøk registrert',
    other: '{n} forsøk registrert',
  },
  hints: { one: '{n} hint brukt', few: '{n} hint brukt', many: '{n} hint brukt', other: '{n} hint brukt' },
  best: {
    one: 'Beste vellykkede design: {n} plassert del.',
    few: 'Beste vellykkede design: {n} plasserte deler.',
    many: 'Beste vellykkede design: {n} plasserte deler.',
    other: 'Beste vellykkede design: {n} plasserte deler.',
  },
  unavailable: 'Forsøkshistorikken er ikke tilgjengelig på denne enheten.',
  retry:
    'Et nytt forsøk beholder tegningen din. Lokal autolagring tar vare på bekreftede endringer; navngitte sikkerhetskopier holder på et sjekkpunkt.',
  replay: 'Spill av dette designet',
  save: 'Lagre et sjekkpunkt',
  open: 'Åpne lagrede sjekkpunkter',
} satisfies typeof en;
