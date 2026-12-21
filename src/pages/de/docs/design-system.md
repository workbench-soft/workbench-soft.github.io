---
layout: ../../../layouts/Guide.astro
title: Designsystem von Workbench Soft
description: Gemeinsame Regeln, Tokens und Komponenten für Web, Android, iOS, TV und Desktop.
---

[Dokumentation](/de/docs/) · [App-Katalog](/apps/)

Die Apps von Workbench Soft verwenden dieselben Regeln für Abstände, Typografie, Farben, Berührungsziele und Komponenten.

[Designkatalog durchsuchen](/de/docs/design-system/catalog/)

## Bausteine

- **Regeln.** Unabhängige Bedienelemente haben mindestens 8 px Abstand. Berührungsziele messen 44 px, unter Android 48 dp. Sichtbarer Tastaturfokus, Kontrast nach WCAG 2.2 AA und Platz für lange Übersetzungen und große Schrift gehören dazu.
- **Tokens.** Das Format [DTCG 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/) unterscheidet Grundwerte, semantische Rollen und Komponentenwerte.
- **Themes.** Ein Produkt kann seine Palette den gemeinsamen Farbrollen zuordnen. Lumiere Player nutzt `lumiereDark` mit Gold auf fast schwarzem Grund. Für alle Themes gelten dieselben Kontrastprüfungen.
- **Leitfaden.** Er erklärt die Wahl von Komponenten, Containern, Tokens und Größen. Der Abstand wächst, wenn Elemente weniger eng zusammengehören. Modale Dialoge sind für Entscheidungen gedacht, die den nächsten Schritt blockieren.
- **Generatoren.** Sie erzeugen CSS-Variablen, TypeScript-Konstanten, Android-Ressourcen in dp und sp sowie Kotlin- und Swift-Konstanten mit Quellrevision und Prüfsumme.

Der Generator erstellt jetzt einen versionierten Datensatz für den öffentlichen Katalog. Er enthält Token-Werte, Hinweise zur Barrierefreiheit, den Plattformstatus je Variante und die veröffentlichte React-API.

## Einbindung in Apps

1. Regeln, Leitfaden und benötigte Dateien nach `design/vendor/wbs/` synchronisieren.
2. CSS im Web einmal zentral einbinden und das Theme über `data-wbs-theme` wählen. Android bindet Ressourcen und Kotlin ein. iOS nutzt Swift mit Dynamic Type.
3. Beim Build die Dateien offline gegen das Manifest prüfen. Lokale Änderungen, fehlende Dateien und zusätzliche lokale Tokens stoppen den Build. Eine zweite Prüfung stoppt den Build, wenn eine Datei einen rohen Farbwert wie einen Hex-Code statt einer Farbrolle bekommt; alte Dateien dürfen ihre nur abbauen. Datenfarben und Markengrafik, etwa eine Farbe pro Dateityp oder ein Logo-Verlauf, dürfen mit schriftlicher Begründung als Ausnahme gelten.
4. Ansichten schrittweise umstellen. Zuerst kommen identische Werte, sichtbare Änderungen werden mit Vorher-nachher-Bildern geprüft.

## Änderungen und Einführung

Änderungen an den zentralen Regeln oder Tokens aktualisieren auch den Leitfaden und diese Seite. Jede App synchronisiert und prüft eine neue Revision vor der Veröffentlichung. Lumiere Player ist der Pilot im Web, auf TV-Geräten und unter Android. Danach folgen weitere Web-Apps, native Apps, Websites und Werkzeuge.
