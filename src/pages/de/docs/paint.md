---
layout: ../../../layouts/Guide.astro
title: Paint Studio – Anleitung
description: Zeichnen, retuschieren, Ebenen bearbeiten und Bilder lokal mit KI verbessern.
---

[Workbench Paint öffnen](/paint/).

## Zeichnen und retuschieren

Öffnen Sie ein Bild oder eine leere Leinwand. Wählen Sie Pinsel, Stift, Radierer, Linie, Rechteck, Ellipse oder Pfeil und stellen Sie die Eigenschaften ein. Beim Kopierstempel mit Alt (Option auf dem Mac) die Quelle anklicken, dann am Ziel malen. Der Quellkreis folgt dem Versatz; eine weiche Kante erleichtert die Übergänge. Shift beschränkt Striche auf acht Richtungen und erzeugt 45-Grad-Linien, Quadrate oder Kreise. Ctrl (Command) zeichnet vom Mittelpunkt aus. **Text** (T) unterstützt mehrere Zeilen, Schrift, Größe, Farbe, Deckkraft, Fett und Kursiv.

## Retusche

Die Gruppe Retusche enthält Wischfinger, Bereichsreparatur, Reparaturpinsel, Kopierstempel, Glätten, Abwedler und Nachbelichter. **Größe**, Stärke und **Weiche Kante** steuern jeden Strich. Bei Stärke 0 % bleibt das Bild unverändert.

- **Bereichsreparatur** einen kleinen Makel antippen oder übermalen, und Paint füllt ihn aus der Umgebung.
- **Reparaturpinsel und Kopierstempel** **Quelle festlegen** drücken und die Quelle antippen, oder mit Alt (Option auf dem Mac) anklicken. Dann die Stelle übermalen. Ausgerichtet behält beim Reparaturpinsel den Abstand zur Quelle von Strich zu Strich bei.
- **Wischfinger, Glätten, Abwedler und Nachbelichter** ziehen, um Farben zu verwischen, feine Struktur zu glätten, aufzuhellen oder abzudunkeln. Bereich begrenzt Abwedler und Nachbelichter auf Tiefen, Mitteltöne oder Lichter.

Jeder Strich ist ein Rückgängig-Schritt. Die Werkzeuge funktionieren mit Maus, Stift und Finger, und die Schaltflächen reagieren auf Tab, Enter und Leertaste.

## Auswählen und transformieren

Rechteck, Ellipse, Zauberstab und intelligente Vorder-/Hintergrundauswahl isolieren Pixel anhand ihrer Farbe. Ersetzen, Hinzufügen oder Abziehen ändert die Auswahl; beim Zauberstab fügt Shift hinzu und Alt zieht ab. Ausgewählte Pixel auf eine separate Ebene heben, verschieben oder an Eckgriffen skalieren. Shift erhält die Proportionen, Ctrl/Command skaliert um die Mitte. Die Auswahl erkennt keine semantischen Objekte. Rastertext bleibt ein Pixelbild; zum Tippen eine Textebene erstellen. OCR und automatische Schrifterkennung fehlen.

## Intelligente Auswahl und Tastenkürzel

Die intelligente Auswahl erkennt ein Objekt oder wählt Vordergrundpixel aus. Nach erfolgreicher Auswahl aktiviert Paint automatisch **Verschieben**, damit Sie das Ergebnis sofort ziehen können. Eine vorhandene entsperrte Objektebene wird ausgewählt und verschiebbar; ein gesperrtes Objekt bleibt ausgewählt und fordert zuerst zum Entsperren auf.

Die Schaltfläche **?** unten rechts öffnet oberhalb des Editors eine nichtmodale Tastenkürzel-Referenz. Sie listet Werkzeugtasten, Bearbeitungsbefehle, Leinwandnavigation, Auswahlmodifikatoren und die Hinweise des aktuellen Werkzeugs. Escape schließt sie und gibt den Fokus an die Hilfeschaltfläche zurück; ein Klick außerhalb schließt sie ebenfalls. Die Referenz steht getrennt vom Eigenschaftenbereich und verbraucht keinen Platz im Arbeitsbereich.

## Ebenen und Ansicht

Aktive Ebene wählen, Reihenfolge, Sichtbarkeit, Sperre, Deckkraft und Mischmodus ändern. Rückgängig/Wiederholen nutzt den Verlauf. Ein Projekt erhält die Ebenen, ein Bildexport fasst die sichtbaren Ebenen zusammen. Mit leerem Arbeitsbereich, Leertaste oder mittlerer Maustaste verschieben. Das Rad zoomt um den Zeiger oder verschiebt je nach Einstellung. Anpassen, tatsächliche Größe, Zwei-Finger-Geste und Pfeiltasten im Handwerkzeug ändern nur die Ansicht.

Beim Öffnen eines Fotos wird der Ladefortschritt angezeigt. Der lokale Editor öffnet Bilder in Originalauflösung bis 50 Megapixel und 16 384 Pixel pro Seite, sofern der Browser über genügend Speicher verfügt, einschließlich JPEGs der Nikon D850 (8256 × 5504). Nikon RAW (NEF) wird nicht unterstützt; für gemeinsame Räume gelten weiterhin die bisherigen Größenlimits.

## Tilt-Shift

Wähle eine sichtbare, entsperrte Rasterebene in einem lokalen Projekt. Öffne **Tilt-Shift** in der Seitenleiste. Stelle die Unschärfe und den scharfen Streifen in der Vorschau ein. Hebe eine aktive Auswahl vorher auf.

## Verflüssigen

Wähle eine sichtbare, entsperrte Rasterebene in einem lokalen Projekt und öffne **Verflüssigen** in der Gruppe Retusche oder in der Seitenleiste. Wähle **Verschieben**, **Zusammenziehen**, **Aufblasen** oder **Wiederherstellen**, stelle Größe, Stärke und weiche Kante ein und ziehe über die Vorschau. **Original anzeigen** vergleicht das Ergebnis mit der Ebene. **Anwenden** ändert die Ebene in einem Schritt, den du rückgängig machen kannst. **Abbrechen** lässt sie unverändert.

Ist die Vorschau fokussiert, bewegen die Pfeiltasten den Pinsel, mit Shift weiter. Die Leertaste beginnt und beendet einen Strich, Escape verwirft ihn. Plus, Minus und Null zoomen und passen das Bild ein. In gemeinsamen Räumen funktioniert Verflüssigen noch nicht.

## Automatische Farbkorrektur

Öffnen Sie die Farbkorrektur und wählen Sie **Professionelle automatische Farbkorrektur**. Auto zeigt die vorgeschlagenen Werte und kann die Belichtung beibehalten, um bewusst helle oder dunkle Bildstimmungen zu erhalten. Vergleichen Sie Vorher und Nachher und ändern Sie die Werte bei Bedarf vor dem Anwenden.

## Exportieren

**Export** oder Ctrl/Command+S öffnet PNG-, JPEG- und WebP-Export. Größe oder Vorgabe, Seitenverhältnis, Qualität und Hintergrund einstellen. JPEG unterstützt keine Transparenz. Zum Weiterbearbeiten das Projekt separat speichern.

## Lokale Retusche und Objektentfernung

Unerwünschten Bereich auf bearbeitbarer Ebene auswählen und **Auswahl mit KI füllen** öffnen. **Lokale Reparatur (glatt, kostenlos)** rekonstruiert glatte Flächen; **Lokale Reparatur (Textur, kostenlos)** sucht passende Texturen und nutzt bei Bedarf die glatte Variante. Kantenübergang anpassen. Beide Modi arbeiten ohne Upload, Konto oder Modell-Download im Browser. Sie verstehen keine Textanweisungen und garantieren keine semantische Rekonstruktion. Rückgängig stellt das Original wieder her.

## KI-Vergrößerung

**KI-Vergrößerung** wählen, passendes Real-ESRGAN-Modell für Fotos, Animation oder Video und verfügbare 2×/4×-Skalierung auswählen. Das Modell wird beim ersten Einsatz geladen und lokal im Worker mit WebGPU oder CPU ausgeführt. Große Bilder kosten Zeit und Speicher. **Original zeigen** ermöglicht den Vergleich; **PNG speichern** speichert das Ergebnis; **Als neues Bild öffnen** ersetzt das Dokument ausdrücklich durch ein flaches Bild. Vorschau und Export lassen die ursprünglichen Ebenen unverändert. KI kann Details erfinden.

## Speichern

**Projekt speichern** speichert die bearbeitbare aktuelle Revision. Bildexport speichert nicht das Projekt. Beim Öffnen, Ersetzen, Neuerstellen oder Verlassen können Warnungen vor ungespeicherten Änderungen erscheinen.

Öffnen Sie nach dem Schließen oder Neuladen von Paint in der Werkzeugleiste **Letzte Dateien** und wählen Sie Ihr Projekt aus. Wenn die lokale Wiederherstellung aktiviert war, öffnet Paint die zuletzt in diesem Browserprofil gespeicherte Wiederherstellungskopie samt dem darin enthaltenen Bearbeitungsverlauf. Laden Sie mit **Projekt speichern** eine Projektdatei herunter, wenn Sie eine separate Kopie behalten oder das Projekt in einem anderen Browser öffnen möchten.

Erstellen Sie zuerst eine Vorher-Nachher-Vorschau des ausgewählten Bereichs. Wenden Sie die Reparatur an oder brechen Sie mit Escape ab, um das Original und den Verlauf zu behalten.

## Privates Gemini (nur lokaler Start)

Im lokalen Editor einen bearbeitbaren Bereich auswählen, in AI fill den Ersatz beschreiben und absenden. Der konfigurierte Dienst erhält Bildausschnitt und Maske. Das Ergebnis wird nur innerhalb der Auswahl eingefügt und ist als ein Schritt rückgängig zu machen. Abbrechen ist möglich; alte Anfragen überschreiben kein geändertes Dokument. Ein authentifizierter lokaler Runner mit Kontingent ist erforderlich, für öffentliche Besucher nicht zugänglich. Vertrauliche Bilder nicht ohne Erlaubnis senden.
