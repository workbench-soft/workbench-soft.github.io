import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  checking: 'Sjekker støtteposisjoner i nærheten…',
  simulating: 'Simulerer konstruksjonen din…',
  solved: forms('Løst lokalt på {n} tikk!', 'Løst lokalt på {n} tikk!'),
  trivial: 'Ugyldig utfordring: startscenen vinner allerede.',
  missed: 'Målet ble ikke nådd. Juster konstruksjonen og prøv igjen.',
  cancelled: 'Simuleringen ble avbrutt. Konstruksjonen din er uendret.',
  autoSave: 'Endringer lagres automatisk på denne enheten.',
  savingRecovery: 'Lagrer gjenopprettingen…',
  recoverySaved: 'Gjenopprettingen er lagret på denne enheten.',
  notSaved: 'Gjenopprettingen ble ikke lagret. {detail}',
} satisfies typeof en;
