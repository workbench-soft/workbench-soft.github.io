import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  title: 'Fellesskapsmoderering',
  intro:
    'Gå gjennom nøyaktige oppdragsrevisjoner og sikkerhetsrapporter. Bare godkjente oppdrag vises i den offentlige katalogen.',
  refresh: 'Oppdater gjennomgangskøen',
  awaiting: forms('{n} oppdrag venter på gjennomgang', '{n} oppdrag venter på gjennomgang'),
  none: 'Ingen oppdrag venter på gjennomgang.',
  flagged: 'Rapportert, skjult',
  pending: 'Venter',
  reports: forms('{n} rapport', '{n} rapporter'),
  inspect: 'Undersøk oppdrag',
  inspectLabel: 'Undersøk {title}',
  loading: 'Laster gjennomgangskøen…',
  checking: 'Sjekker uforanderlig oppdragsrevisjon…',
  deciding: 'Sender avgjørelsen…',
  approved: 'Oppdraget er godkjent for fellesskapskatalogen.',
  rejected: 'Oppdraget er avvist. Det forblir privat.',
  detail: {
    label: 'Undersøk oppdrag for moderering',
    revision: 'Revisjon: {id}',
    remix: 'Remiks av revisjon: {id}',
    flagged: 'Skjult etter rapportering',
    pending: 'Venter på første gjennomgang',
    concerns: 'Rapporterte problemer ({n})',
    noReports: 'Ingen rapporter.',
    scene: 'Startscene og mål',
    objective: 'Lever til ({x}, {y}) innen {seconds} s. Delbudsjett: {budget}.',
    stock: 'Tilgjengelig lager',
    legend: 'Gå gjennom akkurat denne revisjonen',
    confirm: 'Jeg har gått gjennom den offentlige teksten, oppdraget og rapportene.',
    approve: 'Godkjenn for fellesskapet',
    reject: 'Avvis oppdrag',
    back: 'Tilbake til gjennomgangskøen',
  },
} satisfies typeof en;
