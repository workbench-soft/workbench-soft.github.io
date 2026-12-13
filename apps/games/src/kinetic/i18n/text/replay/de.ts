import type { ReplayPlayerText } from './index.ts';

const de: ReplayPlayerText = {
  launcher: {
    title: 'Lauf-Wiederholungen',
    description:
      'Nimm einen pausierten Lauf auf, spule durch die Zeitleiste und speichere oder exportiere die Wiederholung.',
    capture: 'Wiederholung aufnehmen',
    library: 'Wiederholungen öffnen',
    opening: 'Wiederholungsstudio wird geöffnet…',
    ready: 'Bereit, den aktuellen Lauf aufzunehmen.',
    reconnect: 'Verbinde dich neu, bevor du eine Wiederholung aufnimmst.',
    unavailable: 'In diesem Raum ist keine Wiederholungsaufnahme möglich.',
    pause: 'Pausiere die Simulation, um den aktuellen Lauf aufzunehmen.',
    run: 'Starte die Maschine oder gehe einen Schritt, bevor du eine Wiederholung aufnimmst.',
    saving: 'Warte, bis die Simulation gespeichert ist.',
  },
  playback: {
    preview: 'Schreibgeschützte Vorschau der Wiederholung',
    canvas: 'Vorschau der Maschine',
    fit: 'Aktuelles Bild einpassen',
    zoomIn: 'Vergrößern',
    zoomOut: 'Verkleinern',
    zoomInLabel: 'Wiederholung vergrößern',
    zoomOutLabel: 'Wiederholung verkleinern',
    help: 'Ziehen zum Verschieben. Vorschau im Fokus: Pfeile verschieben, +/− zoomt, F passt ein. Die Zeitleiste reagiert auf Pfeiltasten, Pos1 und Ende.',
    physics:
      'Die Physik läuft mit 60 festen Schritten pro Sekunde. Bewegung wird aus 15 Proben pro Sekunde interpoliert; Signale behalten ihren letzten Zustand.',
    position: 'Position in der Wiederholung',
    play: 'Vorschau abspielen',
    pause: 'Vorschau pausieren',
    start: 'Anfang',
    previous: '−4 Schritte',
    next: '+4 Schritte',
    previousLabel: '−4 Schritte, vorherige Probe',
    nextLabel: '+4 Schritte, nächste Probe',
    speed: 'Wiedergabetempo',
    timelineText: '{now} Sekunden von {end} Sekunden',
    clockText: '{now} / {end} s · Schritt {tick}',
  },
};
export default de;
