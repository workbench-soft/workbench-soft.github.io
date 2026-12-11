import type en from './en.ts';

export default {
  bestResult: 'Bestes Übungsergebnis',
  bestRun: 'Bester Übungslauf: {s} Sekunden. Weniger Teile zählen zuerst, bei Gleichstand entscheidet die Zeit.',
  noParts: 'Keine selbst platzierten Teile verwendet.',
  personal: 'Diese Ergebnisse bleiben privat. Die Prüfung für den Raum kommt vom Server.',
  saved: 'Checkpoint auf diesem Gerät gespeichert.',
  saveFailed: 'Checkpoint konnte nicht gespeichert werden.',
  summary: 'Versuche und gespeicherter Entwurf',
  attempts: {
    one: '{n} Versuch gespeichert',
    few: '{n} Versuche gespeichert',
    many: '{n} Versuche gespeichert',
    other: '{n} Versuche gespeichert',
  },
  hints: { one: '{n} Tipp genutzt', few: '{n} Tipps genutzt', many: '{n} Tipps genutzt', other: '{n} Tipps genutzt' },
  best: {
    one: 'Bester erfolgreicher Entwurf: {n} platziertes Teil.',
    few: 'Bester erfolgreicher Entwurf: {n} platzierte Teile.',
    many: 'Bester erfolgreicher Entwurf: {n} platzierte Teile.',
    other: 'Bester erfolgreicher Entwurf: {n} platzierte Teile.',
  },
  unavailable: 'Versuchsverlauf auf diesem Gerät nicht verfügbar.',
  retry:
    'Ein neuer Versuch behält deinen Bauplan. Die lokale Autosicherung bewahrt bestätigte Änderungen; benannte Sicherungen halten einen Checkpoint fest.',
  replay: 'Diesen Entwurf abspielen',
  save: 'Checkpoint des Entwurfs speichern',
  open: 'Gespeicherte Checkpoints öffnen',
} satisfies typeof en;
