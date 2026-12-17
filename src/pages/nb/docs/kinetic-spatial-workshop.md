---
layout: ../../../layouts/Guide.astro
title: 'Kinetics romlige verksted'
description: 'Bygg og test maskiner i et ekte 3D-arbeidsområde med arbeidsplan, romlige streker og signalenheter.'
---

Velg **Free workshop 3D** for å bygge i en ekte romlig verden. Eksisterende 2D-prosjekter beholder planarfysikken.

## Tegn et romlig strøk

Velg en støttet del, for eksempel en renne eller bjelke, og arbeidsplanet XY, XZ eller YZ. Plasser første punkt på en synlig flate, kontakt eller valgt plan, og legg til punkter. Du kan bytte plan ved siste node, justere dybden, skrive inn koordinater eller feste enden til en kontakt.

Forhåndsvisningen bruker samme geometri som den fysiske kollideren. Skarpe knekk, selvkryss og for liten radius markeres før du fullfører. Enter eller **Done** lagrer strøket som én angrebar handling. Backspace fjerner siste punkt; Escape avbryter. Kamerarotasjon bevarer utkastet. Topp-, front- og sidevisning hjelper med justering.

## Romlige signaler

Pulse-knappen sender et servergodkjent HIGH-signal i seks simuleringstikk (0,1 sekunder), og går deretter til LOW. Under Pause legges trykket i kø. Reset fjerner ventende pulser. En SET/RESET-lås kan holde effekten. Støttede timere og snapshots bevarer signaltilstand under gjenoppretting.

Inspektøren viser serverbekreftet utgang. Utdaterte kjøringsrevisjoner og lagringsfeil avvises.

## Begrensninger

Ikke alle katalogdeler har romlig kollider ennå. 3D-katalogen viser bare støttede deler; andre mekanismer er planlagt eller finnes bare i 2D. Berøring, tilgjengelighet, mobil ytelse og menneskelig oppgavetesting er separate akseptkrav.
