import type { Arch } from '../../types';

const features: Arch['features'] = {
  Scan: 'Ein Rust-Durchlauf läuft neben der Oberfläche und sendet die Dateien in Stapeln. Die Tabelle puffert sie, also kostet ein großer Ordner nur wenige Neuzeichnungen pro Sekunde.',
  'Capture dates':
    'Ein Pool von ExifTool-Prozessen bleibt offen und liest jeden Stapel, sobald der Scan ihn findet. Die Prozesse laufen mit niedriger Priorität auf der Hälfte der Kerne.',
  'Places offline':
    'Ein GeoNames-Auszug und Parkumrisse laden einmal in ein Raster von 1 Grad. Eine Suche liest nur die nahen Zellen, und kein GPS-Punkt verlässt den PC.',
  'Plan first':
    'Das geteilte Crate der Ordnerregeln gibt jeder Datei Ordner und Namen als Probelauf. Die Tabelle zeigt jeden Plan vor der Bestätigung.',
  Moves:
    'Ein einziges Rust-Modul macht jede Dateiänderung, mit Umbenennen ohne Ersetzen oder geprüfter Kopie. Pause und Abbrechen stoppen eine lange Kopie mittendrin und entfernen den unfertigen Teil. Ein verlorener Ordner pausiert den Lauf, und Fortsetzen macht mit den übrigen Dateien weiter.',
  'History, undo and redo':
    'Jeder Lauf schreibt ein JSONL-Protokoll in den App-Datenordner, eine Zeile pro Datei. Rückgängig und Wiederholen spielen das Protokoll mit denselben Prüfungen ab. Ein gestopptes oder unterbrochenes Rückgängig macht mit den übrigen Dateien weiter.',
  Settings:
    'Das Backend speichert Ziel, Modi und Heimatort in einer JSON-Datei. Die Sprachwahl bleibt im Speicher des Webviews.',
  'File table':
    'React zeichnet eine Zeile pro Datei aus den Backend-Ereignissen. Ein Doppelklick auf einen Ort öffnet Leaflet über OpenStreetMap-Kacheln.',
  'Self-update':
    'tauri-plugin-updater liest die Datei des neuesten Release beim Start und bei der Rückkehr ins Fenster. Der Download startet nach Update, die Installation nach Jetzt neu starten.',
  'One command install':
    'Ein PowerShell-Skript liest die neueste Version aus der Release-Datei. Es lädt den Installer und startet ihn still für den aktuellen Nutzer.',
};

export default features;
