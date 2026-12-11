import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  title: 'Community-Moderation',
  intro:
    'Prüfe genaue Missionsrevisionen und Sicherheitsmeldungen. Nur freigegebene Missionen erscheinen im öffentlichen Katalog.',
  refresh: 'Prüfliste aktualisieren',
  awaiting: forms('{n} Mission wartet auf Prüfung', '{n} Missionen warten auf Prüfung'),
  none: 'Keine Missionen warten auf Prüfung.',
  flagged: 'Gemeldet, ausgeblendet',
  pending: 'Ausstehend',
  reports: forms('{n} Meldung', '{n} Meldungen'),
  inspect: 'Mission prüfen',
  inspectLabel: '{title} prüfen',
  loading: 'Prüfliste wird geladen…',
  checking: 'Unveränderliche Missionsrevision wird geprüft…',
  deciding: 'Entscheidung wird gesendet…',
  approved: 'Mission für den Community-Katalog freigegeben.',
  rejected: 'Mission abgelehnt. Sie bleibt privat.',
  detail: {
    label: 'Mission zur Moderation prüfen',
    revision: 'Revision: {id}',
    remix: 'Remix von Revision: {id}',
    flagged: 'Nach Meldung ausgeblendet',
    pending: 'Wartet auf erste Prüfung',
    concerns: 'Gemeldete Bedenken ({n})',
    noReports: 'Keine Meldungen.',
    scene: 'Startszene und Ziel',
    objective: 'Liefere nach ({x}, {y}) in {seconds} s. Teilebudget: {budget}.',
    stock: 'Verfügbarer Vorrat',
    legend: 'Genau diese Revision prüfen',
    confirm: 'Ich habe den öffentlichen Text, die Mission und die Meldungen geprüft.',
    approve: 'Für Community freigeben',
    reject: 'Mission ablehnen',
    back: 'Zurück zur Prüfliste',
  },
} satisfies typeof en;
