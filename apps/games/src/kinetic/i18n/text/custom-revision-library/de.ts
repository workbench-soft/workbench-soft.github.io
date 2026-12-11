import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  summary: 'Deine geprüften privaten Missionen',
  intro: 'Finde früher geprüfte Revisionen nach Namen. Sie bleiben privat, bis du einen Spieler-Link erstellst.',
  refresh: 'Private Missionsbibliothek aktualisieren',
  load: 'Gespeicherte Revisionen laden',
  select: 'Gespeicherte Revision wählen',
  selected: 'Gewählte private Revision',
  budget: 'Teilebudget für Spieler: {n}',
  download: 'Spieleraufgabe herunterladen',
  loading: 'Gespeicherte Revisionen werden geladen…',
  opening: 'Gewählte Mission wird geladen…',
  loaded: forms('{n} geprüfte Revision geladen.', '{n} geprüfte Revisionen geladen.'),
  none: 'Noch keine geprüften privaten Missionen.',
  downloaded: 'Spieleraufgabe ohne private Referenz heruntergeladen.',
} satisfies typeof en;
