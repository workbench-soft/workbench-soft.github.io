---
layout: ../../../layouts/Guide.astro
title: "Kinetic – räumliche Werkstatt"
description: "Baue und teste Maschinen in einem echten 3D-Arbeitsraum mit Arbeitsebenen, räumlichen Strichen und Signalgeräten."
---

Wähle **Free workshop 3D**, um in einer echten räumlichen Welt zu bauen. Bestehende 2D-Projekte behalten ihre planare Physik.

## Räumlichen Strich zeichnen

Wähle ein unterstütztes Teil wie Rinne oder Balken und die Arbeitsebene XY, XZ oder YZ. Setze den ersten Punkt auf eine sichtbare Oberfläche, einen Socket oder eine ausdrücklich gewählte Ebene und füge weitere Punkte hinzu. Du kannst die Ebene am letzten Knoten wechseln, Tiefe und Koordinaten eingeben oder das Ende an einem Socket einrasten lassen.

Die Vorschau verwendet dieselbe Geometrie wie der physische Collider. Scharfe Knicke, Selbstüberschneidungen und zu kleine Radien werden vor dem Abschluss markiert. Enter oder **Done** übernimmt den Strich als einen Undo-Schritt. Backspace entfernt den letzten Punkt; Escape bricht ab. Kameradrehung erhält den Entwurf. Draufsicht, Vorder- und Seitenansicht helfen beim Ausrichten.

## Räumliche Signale

Die Pulse-Taste sendet ein serverbestätigtes HIGH-Signal für sechs Simulationstakte (0,1 Sekunden) und kehrt dann zu LOW zurück. Während Pause wird ein Tastendruck vorgemerkt. Reset löscht wartende Impulse. Eine SET/RESET-Sperre kann die Wirkung halten. Unterstützte Timer und Snapshots erhalten laufende Signale bei der Wiederherstellung.

Der Inspector zeigt den serverbestätigten Ausgang. Veraltete Laufrevisionen und Speicherfehler werden abgewiesen.

## Grenzen

Noch nicht jedes Katalogteil hat einen räumlichen Collider. Im 3D-Katalog erscheinen nur unterstützte Teile; andere Mechanismen bleiben geplant oder sind in 2D verfügbar. Touch, Barrierefreiheit, mobile Leistung und menschliche Missionstests bleiben separate Abnahmearbeit.
