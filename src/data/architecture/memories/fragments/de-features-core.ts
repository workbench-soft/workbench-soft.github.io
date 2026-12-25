import type { Arch } from '../../types';

const core: Arch['features'] = {
  'Daily reminder':
    'expo-notifications hält einmalige Erinnerungen für die nächsten 7 Tage, die die Hintergrundaufgabe aus dem Index plant. Eine Reise ins Ausland an dem Tag bestimmt das Jahr.',
  Memories:
    'Eine Abfrage über eine Tabelle mit Fotozahlen pro Tag findet jedes Jahr mit Fotos an diesem Datum. Trigger halten die Tabelle aktuell, also bleiben die Dateizeilen ungelesen.',
  Trips:
    'Die App schneidet Folgen von Tagen im Ausland aus den Zahlen pro Tag. Der Reiselink öffnet die Fotos vom ersten bis zum letzten Tag. Füge unter Einstellungen und Zuhause den früheren Wohnort und den Zeitraum hinzu. Memories berücksichtigt diesen Wohnort bei Reisen in diesem Zeitraum. Die App sucht in der lokalen Ortsdatenbank und berechnet Reisen anhand der Wohnorte am Fotodatum. Dieselbe NAS-Galerie speichert diese Einstellungen für mehrere Handys.',
  Photos:
    'FlashList zeichnet die Kacheln auf dem Bildschirm und einen Bildschirm voraus. Jede Kachel zeigt das kleine EXIF-Vorschaubild aus dem Cache des Handys.',
  'Filter by place':
    'Die Ortssuche liest Länder und Orte aus den Zahlen pro Tag. Die Auswahl wird zu einer weiteren Bedingung in jeder Abfrage der Galerie.',
  'Camera and drone shots':
    'Das Modell im EXIF oder der Dateiname entscheidet beim Abgleich über Handy, Kamera oder Drohne. Der Index speichert das pro Datei.',
  'Tile size':
    'Ein Handler für die Pinch-Geste setzt 1 bis 6 Kacheln pro Reihe. Ein gespeicherter Wert steuert jedes Raster.',
  'Send many photos at once':
    'Die App kopiert die Auswahl in ihren Cache, 3 auf einmal. Ein kleines natives Modul gibt sie in einem Zug an das Teilen-Menü des Systems.',
  'Share an album by link':
    'Die App schreibt per WebDAV eine Albumdatei auf das NAS. Ein Node-Server auf dem NAS zeigt sie über Tailscale Funnel, mit Vorschauen von sharp.',
  'Memories in the browser':
    'Ein Node-Server auf dem NAS liefert die Web-Version aus und reicht WebDAV unter derselben Adresse durch. Tailscale Serve hält ihn im Tailnet.',
  Organize:
    'Jede Karte startet eine Aufgabe: das Sortieren der Kamera, den Upload oder das Freigeben. Die Rust-Ordnerregeln planen Ordner und Namen, bevor eine Datei wandert. Unter Android verhindert eine gemeinsame Schreibwarteschlange, dass Sortierung und Übertragung dieselben Dateien gleichzeitig ändern. Die Karten zeigen den messbaren Fortschritt des Schritts oder eine unbestimmte Anzeige und behalten das Ergebnis. Stopp bricht offene Lesevorgänge sofort ab, und eine schon ans NAS gesendete Änderung läuft im Hintergrund zu Ende. Antwortet das NAS nicht mehr, pausiert die Aufgabe bei ihrer Datei.',
  'Synced photos stay for a chosen time':
    'Der Index merkt sich, wann jeder Upload fertig war. Ist die gewählte Zeit vorbei, prüft eine Hintergrundaufgabe die Kopie auf dem NAS noch einmal und löscht erst dann die Datei auf dem Handy.',
  'Import from Google Photos':
    'Die Picker API von Google Fotos zeigt nur die Einträge, die die Person wählt. Die App lädt sie in den Kameraordner, und der Upload übernimmt sie.',
  'Sort picked photos on the NAS':
    'Die Rust-Ordnerregeln planen für jede Datei einen neuen Ordner und Namen. Ein WebDAV MOVE legt sie dort ab, und der Index auf dem Handy folgt sofort. In der Prüfung ist der alte Pfad rot und der neue grün. Während des Sortierens zeigt die Organize-Kopfzeile die Quellordner. Beim Sortieren eines Monats werden Ordner wie 2025/5 und 2025/05 unter 2025/05 zusammengeführt. Beim Sortieren alter Reiseexporte kommen Städte und Sammlungen in einen gemeinsamen Reiseordner. Nummerierte Albumkopien werden zusammengeführt.',
  Viewer:
    'expo-image zeigt das volle Foto über dem Vorschaubild aus dem Cache. expo-video streamt Videos mit Bereichsanfragen vom NAS.',
  'Connect to the NAS':
    'Eine mDNS-Suche listet die Geräte im WLAN, und eine Probe findet den WebDAV-Port. Der Login bleibt im sicheren Speicher des Handys.',
  'Photos away from home':
    'Eine Probe der Heimadresse läuft beim Start und bei jedem Netzwechsel. Ohne Antwort nimmt die App die Tailscale-Adresse.',
  'Sync progress':
    'Das Banner liest den laufenden Stand des Abgleichs auf dem Handy. Der NAS-Teil kommt aus einer Statusdatei, die der Indexer jede Minute schreibt.',
  'Mobile data':
    'Eine Prüfung steht vor jeder NAS-Aufgabe über mobile Daten. Die gespeicherte Antwort lässt sie laufen oder auf WLAN warten.',
  'Index from the NAS':
    'Ein Node-Container auf dem NAS liest die Köpfe von der eigenen Platte und schreibt eine Indexdatei neben die Fotos. Das Handy lädt sie und ergänzt die fehlenden Zeilen.',
  'Move the index to a new phone':
    'SQLite kopiert den NAS-Teil des Index in eine Datei für das Teilen-Menü. Das neue Handy hängt diese Datei an und kopiert ihre Zeilen hinein.',
  Language:
    'i18next hält die 9 Kataloge, und expo-localization liest die Sprache des Handys. Eine Wahl in den Einstellungen geht vor und plant die Erinnerungen neu.',
  Theme:
    'Eine Palette hält einen hellen und einen dunklen Satz Farben. Die Bildschirme lesen sie über einen Hook, der dem Handy oder der gespeicherten Wahl folgt.',
  'Ads and remove ads':
    'Google Mobile Ads zeigt nach der Einwilligung die AdMob-Banner und die Vollbildanzeige. expo-iap verkauft Werbung entfernen über Google Play.',
};

export default core;
