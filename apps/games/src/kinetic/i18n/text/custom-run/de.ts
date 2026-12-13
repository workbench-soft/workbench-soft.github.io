import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  checking: 'Stützpositionen in der Nähe werden geprüft…',
  simulating: 'Deine Konstruktion wird simuliert…',
  solved: forms('Lokal in {n} Tick gelöst!', 'Lokal in {n} Ticks gelöst!'),
  trivial: 'Ungültige Aufgabe: Die Startszene gewinnt schon.',
  missed: 'Ziel nicht erreicht. Pass deine Konstruktion an und versuch es noch mal.',
  cancelled: 'Simulation abgebrochen. Deine Konstruktion bleibt unverändert.',
  autoSave: 'Änderungen werden automatisch auf diesem Gerät gesichert.',
  savingRecovery: 'Wiederherstellung wird gesichert…',
  recoverySaved: 'Wiederherstellung auf diesem Gerät gesichert.',
  notSaved: 'Wiederherstellung nicht gesichert. {detail}',
} satisfies typeof en;
