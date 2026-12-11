import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  summary: 'Dine verifiserte private oppdrag',
  intro: 'Finn tidligere verifiserte revisjoner etter navn. De forblir private til du lager en spillerlenke.',
  refresh: 'Oppdater biblioteket med private oppdrag',
  load: 'Last inn lagrede revisjoner',
  select: 'Velg en lagret revisjon',
  selected: 'Valgt privat revisjon',
  budget: 'Delbudsjett for spillere: {n}',
  download: 'Last ned spillerutfordringen',
  loading: 'Laster inn lagrede revisjoner…',
  opening: 'Laster inn valgt oppdrag…',
  loaded: forms('{n} verifisert revisjon lastet inn.', '{n} verifiserte revisjoner lastet inn.'),
  none: 'Ingen verifiserte private oppdrag ennå.',
  downloaded: 'Spillerutfordringen er lastet ned uten den private referansen.',
} satisfies typeof en;
