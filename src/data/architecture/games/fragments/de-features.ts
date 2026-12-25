import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Rooms by link':
    'Der Worker ordnet jedem Raumcode ein eigenes Durable Object zu. Ein zufälliges Token im Browser steht für den Spieler, und der Raum speichert nur seinen Hash.',
  'Kids mode':
    'Die Sprachausgabe des Browsers liest jedes Wort vor. Die Kinderwortliste verbindet 80 Wörter mit einem Bild in jeder der 9 Sprachen.',
  'Guess the drawing':
    'Das Raumobjekt wählt das Wort und prüft jeden Rateversuch auf dem Server. Alarme beenden jede Runde, und die Punkte folgen der Geschwindigkeit.',
  'Drawing telephone':
    'Der Raum gibt jeden Satz und jede Zeichnung nach Zeitplan an den nächsten Spieler. Jede Geschichte landet für das Album im Speicher des Raums.',
  'Clue duel':
    'Der Raum verteilt ein gemeinsames Brett aus 12 Wörtern und 2 geheime Wörter pro Team. Der Server zählt eigene und gestohlene Wörter getrennt.',
  'Drawing tools':
    'Der Canvas-Maler macht aus jedem Strich Aktionen auf einem festen Raster. Der Raum schickt sie in Abständen von 80 ms an die anderen Spieler, und Rückgängig entfernt die letzte Aktion.',
  Languages:
    'Die Raum-App hält ihre Texte in 9 Sprachdateien, und die Wortlisten gibt es in 9 Sprachen. Astro baut die Seiten auf Englisch und Russisch.',
  Ads: 'AdSense setzt das Banner auf die Seiten der Website. In den Apps zeigt es das AdMob-Plugin für Capacitor nach dem Einwilligungsformular, wo das Gesetz es verlangt.',
  'Android and iOS apps':
    'Capacitor packt die gebauten Seiten in native Apps, die sie aus lokalen Dateien laden. Die Apps öffnen ihre Sockets beim Worker der Spiele.',
  'Party look':
    'Gemeinsames CSS setzt das nächtliche Leuchten, die hellen Pastelltöne und eine Farbe pro Spiel. Die Bewegung stoppt bei der Einstellung für reduzierte Bewegung.',
  'Kinetic first-run choices':
    'Der Start öffnet Übungen, Kampagne oder eine private bearbeitbare Werkstatt. Projektlinks umgehen die Auswahl; eine fehlgeschlagene Erstellung bewahrt den vorherigen Entwurf. Das Menü erscheint nach dem Laden der Oberflächensprache. Kampagnen und Herausforderungen fordern Missionsdaten beim Öffnen an.',
  'Kinetic sound mixer':
    'Jede der fünf Kampagnen hat eine eigene Wiedergabeliste aus insgesamt 48 Aufnahmen. Menü und freie Werkstatt behalten ihre Wiedergabelisten. Die Notentaste und der Regler steuern die Musik.',
  'Kinetic friction clutches':
    'Die Physik begrenzt das übertragene Drehmoment pro Riemen an der Kupplungswelle. Überlast erlaubt Schlupf, Auskuppeln entfernt die Kopplung.',
  'Kinetic mechanical parts':
    'Planck-Kollisionsformen definieren die Öffnungen. Gelenke begrenzen den Federweg der Puffer.',
  'Kinetic saved part groups':
    'Der Bauplan speichert die Gruppenzugehörigkeit zusammen mit Bauteilen und Verbindungen. Gruppenänderungen nutzen den gemeinsamen Versionsverlauf.',
  'Kinetic 2D and 3D worlds':
    'Das Menü erstellt einen Bauplan im gewählten Raum. Abzeichen lesen Missionsdaten oder den aktiven Bauplan; die Fork-API nutzt die passende Schemaversion. Die Achsgriffe projizieren den Zeigerstrahl auf eine Weltachse und nutzen die geprüfte Bewegung und Rückgängig-Funktion. Ein Zähler mit festen Simulationsschritten steuert die räumlichen Zeitrelais; Snapshot v3 stellt die verbleibenden Takte wieder her. Der SET/RESET-Speicher nutzt das gespeicherte Aktivitätsbit und die SET-Quelle. Der Impulstaster speichert seine verbleibenden Takte im Schalterbyte des Bauteils. Die von Rapier berechnete Kontaktlast bestimmt die Reibung an der ausgerichteten Bandoberfläche. Der Schnappschuss des Taktregisters speichert den nächsten Abtastwert neben der aktuellen Ausgabe. Schnappschuss v4 stellt die Taktphase und den Schaltungsspeicher wieder her. Elektrische Signale steuern die Winkelgeschwindigkeit unterstützter Motoren um ihre lokale Achse. Der Rapier-Kontaktfilter folgt der markierten Seite des Einwegregals. Rapier-Strahlen aktualisieren optische Empfänger für den nächsten Schaltungstakt. Geschaltete Antriebsrotoren begrenzen das Drehmoment an ihrem Drehgelenk. Räumliche Antriebsverbindungen prüfen parallele Achsen in derselben Ebene und übertragen Drehmoment im Verhältnis der Radien.',
  'Kinetic on a phone':
    'Der Editor berechnet seine Panels aus dem Platz um das Feld, damit sich Leiste, Ziele und Tasten nie verdecken. Ein zweiter Finger oder ein gedrehtes Handy bricht eine unfertige Bewegung ab, ohne Eintrag im Verlauf.',
};

export default features;
