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

Lokale Git-commits bruker allerede en felles pre-commit-hook for klargjorte filer med formatterversjon og konfigurasjon fastsatt i hvert repo. Commits via GitHub API eller nettsiden kjører ikke denne hooken.

En felles API-commit-operasjon skal formatere endrede filer før commit. Samme utløser skal kjøre aktuelle lint-regler, bruke bare godkjente sikre rettelser og deretter formatere og kontrollere på nytt. Andre funn sendes til agenten som skrev koden. Urelaterte filer endres ikke, og hele prosjektet kontrolleres ikke før hver commit.

Main Checks og AutoHeal er fortsatt sikkerhetsnettet ved direkte API- eller nettendringer og utilgjengelige verktøy. Full lint, tester og publiseringskrav beholdes på main, uten venting på valgfri PR-CI. Den lokale formateringshooken finnes; skyintegrasjon, filavgrenset lint og dekning av alle klienter er under innføring.
