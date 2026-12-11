import type { WorkshopActionsText } from '../../../workshop-actions-copy.ts';

export default {
  poseRange: 'Position oder Drehung liegt außerhalb des erlaubten Bereichs.',
  poseLimit: 'Das Teil kann sich in diese Richtung nicht weiter bewegen.',
  newMissionLocal:
    'Neue Mission in diesem lokalen Projekt starten? Der aktuelle Entwurf wird ersetzt. Frühere Versionen bleiben wiederherstellbar.',
  newMissionShared: 'Neue Mission starten? Der gemeinsame Bauplan wird für alle ersetzt.',
  pressChanged: 'Lauf- oder Steuerzustand hat sich geändert. Prüfe den aktuellen Stand.',
  pressSent: 'Tastendruck an den Server gesendet.',
  pressNotSent: 'Tastendruck nicht gesendet.',
  builder: 'Baumeister {id}',
  emptyFavorites: 'Noch keine Favoriten. Wähle „Alle Bauteile“ und markiere ein Teil mit dem Stern.',
  emptyRecent: 'Noch keine zuletzt genutzten Teile. Wähle „Alle Bauteile“ und dann ein Teil.',
  emptyMatch: 'Keine passenden Teile. Ändere die Filter.',
  pasteTooLarge: 'Auswahltext ist zu groß. Bleib unter 128 KiB UTF-8-Text.',
  pasteUnreadable: 'Der eingefügte Text ist keine unterstützte Kinetic-Auswahl.',
  pasteChanged: 'Auswahltext hat sich geändert. Prüfe ihn vor dem Einfügen.',
  pasteReading: 'Auswahl wird aus der Zwischenablage gelesen…',
  pasteCancelled: 'Einfügen abgebrochen, weil sich Auswahl, Werkstatt oder Ansicht geändert haben. Versuch es erneut.',
  pasteUnavailable: 'Kein Zugriff auf die Zwischenablage. Füge den Auswahltext unten ein und wähle „Text einfügen“.',
} satisfies WorkshopActionsText;
