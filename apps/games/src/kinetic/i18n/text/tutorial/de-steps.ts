import type { TutorialCopy } from '../../../tutorial-copy.ts';

const steps: TutorialCopy['steps'] = {
  inventory: {
    title: 'Finde dein erstes Teil',
    body: 'Wähle in Parts die „Plattform“. Ihre Karte zeigt Größe, Zweck und Vorrat.',
    tip: 'Tastatur: Mit Tab zur „Plattform“ und Enter drücken. Der Vorrat im Sandkasten ist kein Missionslimit.',
  },
  platform: {
    title: 'Platziere eine Plattform',
    body: 'Klicke oder tippe auf die Werkbank, um die „Plattform“ zu platzieren.',
    tip: 'Tastatur: Fokus auf „Gewählten Typ mittig platzieren“ und Enter drücken.',
  },
  ball: {
    title: 'Füge eine Kugel hinzu',
    body: 'Wähle die „Messingkugel“ und platziere sie über der Plattform.',
    tip: 'Tastatur: Platziere sie in der Mitte. In der nächsten Aufgabe schiebst du die Plattform darunter.',
  },
  move: {
    title: 'Verschiebe die Plattform',
    body: 'Wähle die „Plattform“ unter „Platziertes Teil wählen“. Schiebe sie unter die Kugel.',
    tip: 'Tastatur: Drücke achtmal „Nach unten“ oder addiere 80 zu „Y (px)“ und wähle „Position übernehmen“.',
  },
  rotate: {
    title: 'Gib ihr Gefälle',
    body: 'Lass die „Plattform“ gewählt und wähle „Nach rechts drehen“ für 15° Neigung.',
    tip: '„Nach links drehen“ geht auch. Im Feld „Drehung (Grad)“ kannst du einen genauen Winkel eingeben.',
  },
  run: {
    title: 'Starte deine Maschine',
    body: 'Wähle „Maschine starten“ und sieh zu, wie die Kugel rollt.',
    tip: 'Die Simulation nutzt deinen gespeicherten Entwurf. Ihre Bewegungen ersetzen ihn nicht.',
  },
  pause: {
    title: 'Anhalten und ansehen',
    body: 'Wähle „Simulation pausieren“, um den Lauf anzuhalten.',
    tip: 'Ist die Pause nicht verfügbar, wähle zuerst „Maschine starten“. „Fortsetzen“ setzt denselben Lauf fort.',
  },
  reset: {
    title: 'Zurück zu deinem Entwurf',
    body: 'Wähle „Simulation zurücksetzen“, um wieder zu bearbeiten.',
    tip: 'Hast du das Starten übersprungen, wähle erst „Maschine starten“, dann „Simulation zurücksetzen“. Dein Entwurf bleibt erhalten.',
  },
  connect: {
    title: 'Verkable den Startmotor',
    body: 'Wähle nach „Simulation zurücksetzen“ den „Handschalter“ unter „Platziertes Teil wählen“, dann „Gewähltes Teil verbinden“.',
    tip: 'Wähle dann das „Schaltbare Motor-Rad“ und „Mit erstem Teil verbinden“. Das Kabel überträgt das Schaltsignal.',
  },
  debug: {
    title: 'Finde das fehlende Signal',
    body: 'Wähle den „Handschalter“. Stelle „Anfangszustand des Schalters“ auf EIN, wähle „Einstellung übernehmen“, dann „Maschine starten“.',
    tip: 'Der Motor braucht ein Kabel und ein EIN-Signal. Die Aufgabe gilt, sobald das Signal ihn erreicht.',
  },
  invite: {
    title: 'Bereite eine Einladung vor',
    body: 'Öffne „Einladungen verwalten“ und wähle unter „Einladungen und Zugriff“ den Punkt „Einladung erstellen“.',
    tip: 'Der Link wird dabei nicht verschickt. Wähle „Bearbeiten“ oder „Ansehen“; ob du ihn kopierst und teilst, entscheidest du.',
  },
};
export default steps;
