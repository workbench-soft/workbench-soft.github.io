import type en from './en.ts';

export default {
  invalid: 'Wähle gültige, verschiedene Teile für diese Aktion.',
  locked: 'Ein ausgewähltes Teil ist gesperrt, fehlt oder hat sich geändert. Prüfe die Auswahl und versuche es erneut.',
  incompatible: 'Die Auswahl enthält inkompatible Verbindungen.',
  duplicate: 'Die Auswahl enthält doppelte Verbindungen.',
  wires: 'Das Duplizieren überschreitet das Budget für Signalkabel.',
  hoses: 'Das Duplizieren überschreitet das Budget für Luftschläuche.',
  springs: 'Das Duplizieren überschreitet das Budget für Federn.',
  joints: 'Das Duplizieren überschreitet das Budget für starre Verbindungen.',
  drives: 'Das Duplizieren überschreitet das Budget für Antriebsverbindungen.',
  ropes: 'Das Duplizieren überschreitet das Budget für Seile.',
} satisfies typeof en;
