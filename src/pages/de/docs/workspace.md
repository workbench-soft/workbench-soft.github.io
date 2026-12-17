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

Der gemeinsame lokale Hook formatiert vorgemerkte Dateien und führt danach
gezielte Lint-Prüfungen aus, sofern das Repository den jeweiligen Adapter
pinnt und in seiner Lint-Aufgabe nennt: Ruff für Python, Oxlint für geeignete
JavaScript- und TypeScript-Dateien, ShellCheck für Shell-Dateien, die in der
mise-Lint-Aufgabe ausdrücklich aufgeführt sind, und markdownlint-cli2 für
vorgemerkte `.md`- und `.mdx`-Dateien, wenn das Tool gepinnt und in dieser
Aufgabe deklariert ist. Geprüft werden nur exakte Pfade; automatische
Lint-Korrekturen werden nicht angewendet und die Laufzeit ist begrenzt.
Bei gemischten Web- und Markdown-Änderungen laufen beide passenden Prüfungen.
Nicht unterstützte Adapter bleiben in den Main Checks.

Ein Executor in einem vertrauenswürdigen Checkout ermöglicht Cloud-Agenten
mit genehmigter Shell dieselben Formatierungs- und Lint-Werkzeuge für exakte
Pfade. Er darf nur mit vertrauenswürdiger Repository-Konfiguration verwendet
werden. Sitzungen mit reinem Connector-Zugriff können lokale Werkzeuge nicht
ausführen.

Commits über GitHub-API und Website umgehen den lokalen Hook weiterhin.
Eine serverseitige API-Commit-Operation ist noch nicht verfügbar. Main Checks
und AutoHeal bleiben die Absicherung für direkte API- oder Web-Änderungen,
nicht unterstützte Adapter und nicht verfügbare Werkzeuge. Vollständiger
Projekt-Lint, Tests und Release-Gates bleiben auf main; die Abdeckung aller
Repositories und die AutoHeal-Parität werden noch ausgerollt.
