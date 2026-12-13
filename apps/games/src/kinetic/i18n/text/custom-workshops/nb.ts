import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  heading: 'Verkstedene dine',
  intro: 'Fortsett en lagret konstruksjon, hent tilbake en lokal tegning, eller bygg fritt i det delte verkstedet.',
  openFree: 'Åpne fritt verksted',
  openSaved: 'Åpne lagrede tegninger',
  free: 'Fritt verksted',
  current: 'Nåværende verksted',
  resume: 'Fortsett',
  empty: 'Lenker til de lagrede verkstedene dine vises her etter tilkobling.',
  viewer: 'Bekreftet oppdrag, bare lesing',
  access: 'Tilskuertilgang · Bare lesing',
  remixOf: 'Remiks av revisjon: {id}',
  summary: forms(
    'Leveringsmål: ({x}, {y}). Høyst {n} sekund. Delbudsjett: {budget}.',
    'Leveringsmål: ({x}, {y}). Høyst {n} sekunder. Delbudsjett: {budget}.',
  ),
  stock: 'Tilgjengelig lager av deler',
  askOwner: 'Be eieren om en spillerlenke for å bygge. Tilskuertilgang gir aldri den private løsningen.',
  close: 'Lukk oppdragsvisningen',
} satisfies typeof en;
