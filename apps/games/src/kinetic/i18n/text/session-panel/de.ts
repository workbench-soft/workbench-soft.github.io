import type { SessionPanelText } from './en.ts';

/** German text for `session-panel-copy.ts`. */
export default {
  undo: 'Rückgängig',
  redo: 'Wiederholen',
  retained: {
    one: '{n} abgelehnte Änderung lokal gespeichert.',
    few: '{n} abgelehnte Änderungen lokal gespeichert.',
    many: '{n} abgelehnte Änderungen lokal gespeichert.',
    other: '{n} abgelehnte Änderungen lokal gespeichert.',
  },
  noneSaved: 'Keine abgelehnten Änderungen gespeichert.',
  readFailed: 'Gespeicherte Änderungen nicht lesbar. Bitte erneut versuchen.',
  rejectedTitle: 'Gespeicherte abgelehnte Änderungen',
  loading: 'Wird geladen…',
  load: 'Änderungen laden',
  chooseSaved: 'Gespeicherte Änderung',
  chooseEdit: 'Änderung wählen',
  historyAction: 'gespeicherte Verlaufsaktion',
  connectionOrPart: 'Verbindung oder Bauteil',
  reviewHistory: 'Verlaufsaktion prüfen',
  reviewRetry: 'Prüfen und erneut versuchen',
  original: 'Originaldaten (markieren und kopieren, um eine Sicherung zu behalten)',
  speedSummary: '{speed}×, Simulationstempo und Zeit',
  timing: 'Simulationszeit',
  speed: 'Simulationstempo',
  quarter: 'Viertel Tempo',
  half: 'Halbes Tempo',
  normal: 'Normales Tempo',
  double: 'Doppeltes Tempo',
  physics: 'Die Physik rechnet immer 60 feste Schritte pro Simulationssekunde.',
  stepHelp:
    '„Schritt“ geht pausiert 1/60 Sekunde weiter. Läufe enden nach 120 aktiven oder simulierten Sekunden. „Zurücksetzen“ kehrt mit 1× Tempo zum Bearbeiten zurück.',
  notice: 'Werkstatthinweis',
  openAria: 'Geteilte Mission öffnen',
  sharedIntro: 'Öffne eine geprüfte eigene Mission ohne Konto. Dein Versuch bleibt auf diesem Gerät.',
  linkLabel: 'Zugangslink oder Code der Mission',
  open: 'Mission öffnen',
  secretNote:
    'Wurde hier ein Link geöffnet, ist sein Geheimnis aus der Adressleiste entfernt. Behalte den Originallink, um ihn erneut zu öffnen.',
} satisfies SessionPanelText;
