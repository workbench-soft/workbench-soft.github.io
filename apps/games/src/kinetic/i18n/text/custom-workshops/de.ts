import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  heading: 'Deine Werkstätten',
  intro:
    'Setze einen gespeicherten Bau fort, hole einen lokalen Bauplan zurück oder baue frei in der gemeinsamen Werkstatt.',
  openFree: 'Freie Werkstatt öffnen',
  openSaved: 'Gespeicherte Baupläne öffnen',
  free: 'Freie Werkstatt',
  current: 'Aktuelle Werkstatt',
  resume: 'Fortsetzen',
  empty: 'Links zu deinen gespeicherten Werkstätten erscheinen hier nach dem Verbinden.',
  viewer: 'Geprüfte Mission, nur ansehen',
  access: 'Zuschauerzugang · Nur ansehen',
  remixOf: 'Remix von Revision: {id}',
  summary: forms(
    'Lieferziel: ({x}, {y}). Höchstens {n} Sekunde. Teilebudget: {budget}.',
    'Lieferziel: ({x}, {y}). Höchstens {n} Sekunden. Teilebudget: {budget}.',
  ),
  stock: 'Verfügbarer Teilevorrat',
  askOwner: 'Bitte den Besitzer um einen Spielerlink, um zu bauen. Der Zuschauerzugang enthält nie die private Lösung.',
  close: 'Missionsansicht schließen',
} satisfies typeof en;
