---
layout: ../../../layouts/Guide.astro
title: Workspace-Werkzeuge – lokales Paint und Drucken
description: Lokalen Editor starten und Test- sowie Stapeldruck unter Windows verwenden.
---

## Lokales Paint

Im eingerichteten Windows-Workspace aktualisieren, um !Paint im Stammordner zu erzeugen, oder `_run/paint.cmd` ausführen. Editor ist nur über Loopback erreichbar. Startkonsole schließen, um Server zu stoppen. `_run/paint.cmd --online` öffnet den gehosteten Editor. Privates KI-Füllen erfordert einen authentifizierten Runner; freie Retusche läuft im Browser. Siehe [Paint-Anleitung](/de/docs/paint/).

## Print Mail

Print Test sendet und erfasst einen Probedruck. Print Rest sendet verbleibende Exemplare registrierter Proben. Print All druckt absichtlich alle heutigen Aufträge erneut ohne Probe. Fortschritt wird je Anhang mit korrekter Stückzahl erfasst. Ein gesendeter Auftrag beweist keinen physischen Ausdruck. Vor Wiederholung, besonders Print All, den Drucker prüfen. E-Mail- und Druckerumgebung müssen eingerichtet sein.

## Commit-Qualität: Formatierung und Lint

Lokale Git-Commits verwenden bereits einen gemeinsamen Pre-Commit-Hook für vorgemerkte Dateien mit der im Repository festgelegten Formatter-Version und Konfiguration. Commits über die GitHub-API oder die Website lösen diesen Hook nicht aus.

Geplant ist eine gemeinsame API-Commit-Operation, die geänderte Dateien vor dem Commit formatiert. Derselbe Auslöser soll geeignete Lint-Regeln ausführen, nur freigegebene sichere Korrekturen anwenden und danach erneut formatieren und prüfen. Weitere Befunde gehen an den bearbeitenden Agenten. Unbeteiligte Dateien und vollständige Projektprüfungen bleiben außen vor.

Main Checks und AutoHeal bleiben die Absicherung für direkte API- oder Web-Änderungen und nicht verfügbare Werkzeuge. Vollständiger Lint, Tests und Freigabeprüfungen bleiben auf main, ohne zusätzliche Wartezeit auf optionales PR-CI. Der lokale Formatierungshook existiert; Cloud-Integration, dateibezogener Lint und die Abdeckung aller Clients sind noch in Arbeit.
