import type en from './en.ts';

export default {
  summary: 'Automatische lokale Wiederherstellung',
  intro: 'Letzter bestätigter Entwurf der öffentlichen Werkstatt auf diesem Gerät. Überschreibt den Online-Raum nie.',
  revision: 'Revision {rev}',
  parts: { one: '{n} Teil', few: '{n} Teile', many: '{n} Teile', other: '{n} Teile' },
  failed: 'Wiederherstellung fehlgeschlagen.',
  export: 'Autosicherung exportieren',
  keep: 'Als benannte Sicherung behalten',
  kept: 'Benannte Sicherung gespeichert.',
  confirmFork: 'Diesen Entwurf in einer neuen privaten Werkstatt wiederherstellen?',
  created: 'Werkstatt erstellt.',
  fork: 'In neuer Werkstatt wiederherstellen',
} satisfies typeof en;
