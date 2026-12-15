---
layout: ../../../layouts/Guide.astro
title: Songfactory – Katalog und Cover
description: Lokale Takes hören, Produktionsschritte verfolgen und Cover versionieren.
---

## Takes hören

Take im Song Catalog wählen. Der Katalog bevorzugt die konfigurierte lokale Audiobibliothek und aktualisiert den Index bei fehlenden Dateien. Der bestehende Downloader kann fehlendes Audio in Standardordner laden; ältere Versionen verwenden den Katalog-Fallback. Downloader und Dienst müssen eingerichtet sein.

## Produktion

Ready, In work, Upscaled und Released filtern die Liste. Released bedeutet live veröffentlicht, nicht bloß zur Prüfung eingereicht. Separate Markierungen zeigen Tempo, Cover, Video und Texterklärung.

## Cover und Logos

Art & Video für Song oder Album öffnen. Anbieter, Modell, Quelle, Referenzbilder und Änderungsanweisung wählen. Entwurf und Zwischenversionen vergleichen, optional vergrößern und gewünschte Version anwenden. Veröffentlichung nutzt das freigegebene Cover. Logo-Band getrennt vom Release-Interpreten auswählen, Logo hochladen, prüfen und Ersatz bestätigen. Schriftzüge sind Referenzen; Generierung ist näherungsweise, keine Schrifterkennung.

## KI-Textanbieter

In Catalog Settings Claude Code (Standard), angemeldetes OpenAI Codex CLI oder OpenRouter für unterstützte strukturierte Aufgaben wählen. OpenRouter benötigt serverseitige Zugangsdaten und unterstützt Modellauswahl; Codex benötigt lokale Anmeldung. Der Browser merkt sich die Auswahl, Aufgaben wechseln nicht stillschweigend zu einem anderen Anbieter. Bilder haben eigene Einstellungen.

## Konten

Settings → Google accounts öffnet die Anmeldung im gemeinsamen Browser. Liste aktualisieren, verbundenes Konto und Gemini oder Flow auswählen. Disconnect entfernt die lokale Verbindung. Bei nicht verfügbarem Konto stoppt die explizite Generierung statt die Identität zu wechseln. Ein kompatibler authentifizierter Dienst ist erforderlich; Konten werden nicht automatisch verbunden.

## Songwriting und Textprüfung

**Neuer Song** beginnt mit einer Idee oder Kurzgeschichte. Sprache, Reim, Rhythmus, Struktur, Notizen und optional ein Referenzsong können angegeben werden. Dessen Sprache, Abschnitte und Bedeutung dienen als Orientierung; der Originaltext wird nicht kopiert. Der Entwurf enthält Titel, Text, Prüfergebnis und einen Klangvorschlag. Write again erstellt einen neuen Entwurf.

**Style-Bibliothek** übernimmt den Klang eines anderen Katalogsongs, eines gespeicherten benannten Stils oder eines neu aus dem Text entworfenen Stils. Gespeicherte Stile zeigen Nutzung und zugehörige Songs. Der neue Song wird als Entwurf gespeichert; Suno-Credits werden erst mit Make new takes verbraucht.

**Textprüfung** gruppiert Befunde nach Kategorie und Schweregrad. Fehler und Warnungen haben getrennte Kennzeichnungen und Markierungen. Filter erhalten Entwurf und Tastaturfokus; Go to line markiert die genauen Wörter. Erklärungen lassen sich zwischen Russisch und Englisch umschalten. Ältere Berichte ohne zweisprachige Daten werden als solche gekennzeichnet.

**Check all** prüft fehlende oder veraltete Berichte erneut, neueste Songs zuerst. Nach Stopp oder Neustart wird fortgesetzt, fertige Songs werden übersprungen und jeder Lauf speichert Zahlen zu gefundenen, geeigneten, übersprungenen, geprüften, fehlgeschlagenen und veralteten Songs. Ein abgemeldetes Konto stoppt nur seinen eigenen Worker; andere Worker können fortfahren.


## Katalogmuster und Vermeidungsliste

Patterns zählt ohne KI wiederholte Wörter, Anfangszeilen, Titel und Phrasen sowie Songs mit mehr als 60 % Ähnlichkeit. Gespeicherte zweisprachige Prüfungen ergänzen Reimpaare aus mindestens drei Songs derselben Sprache, Motive, Stimmungen und die zehn Songs mit der niedrigsten Gesamtbewertung. Count again aktualisiert den Bericht. Neue Entwürfe und Textkorrekturen erhalten eine Liste mit bis zu 40 überstrapazierten Wörtern, Reimen und Phrasen der jeweiligen Sprache. Ältere Songs müssen erneut geprüft werden, damit ihre Reime, Motive, Stimmungen und Bewertungen einfließen.
