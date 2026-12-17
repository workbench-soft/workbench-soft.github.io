---
layout: ../../../layouts/Guide.astro
title: Workspace-verktøy – lokal Paint og utskrift
description: Start lokal editor og bruk separate prøve- og batchutskrifter på Windows.
---

## Lokal Paint

Oppdater konfigurert Windows-workspace for å lage !Paint-snarveien i roten, eller kjør `_run/paint.cmd`. Kun tilgjengelig via loopback. Lukk startkonsollen for å stoppe serveren. `_run/paint.cmd --online` åpner den publiserte editoren. Privat KI-fyll krever autentisert runner; gratis reparasjon kjører i nettleseren. Se [Paint-veiledningen](/nb/docs/paint/).

## Print Mail

Print Test sender og registrerer prøveutskrift. Print Rest sender resterende kopier for registrerte prøver. Print All skriver bevisst alle dagens bestillinger på nytt uten prøve. Fremdrift registreres per vedlegg med ønsket kopiantall. Innsendt jobb er ikke bevis på fysisk utskrift. Sjekk skriveren før gjentakelse, spesielt Print All. E-post og skriver må være konfigurert.

## Commit-kvalitet: formatering og lint

Den felles lokale hooken formaterer klargjorte filer og kjører deretter
avgrenset lint når repoet låser adapteren og oppfører den i lint-oppgaven:
Ruff for Python, Oxlint for støttede JavaScript- og TypeScript-filer,
ShellCheck for shell-filer som er uttrykkelig oppført i mise-lint-oppgaven,
og markdownlint-cli2 for klargjorte `.md`- og `.mdx`-filer når verktøyet
er låst og deklarert der. Bare nøyaktige filbaner kontrolleres, automatiske
lint-rettinger brukes ikke, og kjøretiden er begrenset. Blandede web- og
Markdown-endringer kjører begge relevante kontroller. Adaptere som ikke
støttes, blir i Main Checks.

En executor i en betrodd checkout lar skyagenter med godkjent shell kjøre de
samme formaterings- og lint-verktøyene for nøyaktige filbaner. Den må bare
brukes med betrodd repo-konfigurasjon. Økter som bare har en connector, kan
ikke kjøre lokale verktøy.

Commits via GitHub API eller nettsiden omgår fortsatt den lokale hooken.
Det finnes ennå ingen serverbasert API-operasjon for å opprette commits.
Main Checks og AutoHeal er fortsatt sikkerhetsnettet for direkte API- eller
webendringer, adaptere som ikke støttes og verktøy som ikke er tilgjengelige.
Full prosjekt-lint, tester og publiseringskrav forblir på main; dekning av
alle repoer og AutoHeal-paritet rulles fortsatt ut.
