import type en from './en.ts';

export default {
  states: {
    pending: 'Wartet auf Moderation',
    approved: 'Freigegeben, in der Community sichtbar',
    flagged: 'Bis zur weiteren Prüfung ausgeblendet',
    rejected: 'Abgelehnt, nicht öffentlich',
    withdrawn: 'Zurückgezogen, nicht öffentlich',
  },
  summary: 'In der Community veröffentlichen',
  intro: 'Nur die gewählte unveränderliche Revision wird geprüft. Private Verweise und Hinweise bleiben privat.',
  check: 'Community-Status prüfen',
  refresh: 'Community-Status aktualisieren',
  status: 'Community-Status: {state}',
  private: 'Privat, nicht eingereicht',
  expiry: 'Prüfdaten der Community verfallen nach 30 Tagen. Danach startet eine neue Einreichung eine neue Prüfung.',
  confirmLegend: 'Öffentliche Einreichung bestätigen',
  approvalNote: 'Nach der Freigabe sind genau diese Aufgabe, ihr Titel und ihre Beschreibung für alle sichtbar.',
  consent: 'Ich habe den öffentlichen Text geprüft und möchte diese Revision einreichen.',
  submit: 'Zur Community-Prüfung einreichen',
  removeLegend: 'Community-Zugang entfernen',
  withdrawNote:
    'Das Zurückziehen blendet diesen Eintrag sofort aus. Seine Community-Kopie und Prüfhistorie werden nach 30 Tagen gelöscht. Bereits heruntergeladene Aufgaben lassen sich nicht zurückholen.',
  confirmWithdraw: 'Zurückziehen dieses Eintrags bestätigen.',
  withdraw: 'Community-Eintrag zurückziehen',
  checking: 'Veröffentlichungsstatus wird geprüft…',
  updated: 'Veröffentlichungsstatus aktualisiert.',
  disabled: 'Veröffentlichen in der Community ist nicht aktiviert.',
  submitting: 'Revision wird zur Prüfung eingereicht…',
  received: 'Einreichung erhalten. Den aktuellen Prüfstatus siehst du unten.',
  withdrawing: 'Community-Eintrag wird zurückgezogen…',
  withdrawn: 'Community-Eintrag zurückgezogen. Deine private Revision bleibt unverändert.',
} satisfies typeof en;
