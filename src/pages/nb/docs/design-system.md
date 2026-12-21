---
layout: ../../../layouts/Guide.astro
title: Designsystemet til Workbench Soft
description: Felles regler, designtokener og komponenter for nett, Android, iOS, TV og datamaskin.
---

[Dokumentasjon](/nb/docs/) · [Appkatalog](/apps/)

Workbench Soft-appene deler regler for avstand, typografi, farger, trykkflater og komponentenes oppførsel.

[Bla i designkatalogen](/nb/docs/design-system/catalog/)

## Delene i systemet

- **Regler.** Uavhengige kontroller har minst 8 px mellomrom. Trykkflater måler 44 px, eller 48 dp på Android. Tastaturfokus skal synes, kontrasten følger WCAG 2.2 AA og oppsettet gir plass til lange oversettelser og stor skrift.
- **Designtokener.** Formatet [DTCG 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/) skiller mellom grunnverdier, semantiske roller og komponentverdier.
- **Temaer.** Et produkt kan knytte sin egen palett til felles fargeroller. Lumiere Player bruker `lumiereDark` med gull på nesten sort bakgrunn. Samme kontrastkrav gjelder alle temaer.
- **Veiledning.** Den forklarer valget av komponenter, beholdere, tokener og størrelser. Avstanden øker mellom elementer med svakere sammenheng. En modal dialog brukes når en beslutning må tas før neste trinn.
- **Generatorer.** De lager CSS-variabler, TypeScript-konstanter, Android-ressurser i dp og sp og konstanter for Kotlin og Swift. Hver fil inneholder kilderevisjon og kontrollsum.

Generatoren lager nå et versjonert øyeblikksbilde for den offentlige katalogen. Det inneholder tokenverdier, råd om tilgjengelighet, plattformstatus for hver variant og det publiserte React-API-et.

## Slik kobler apper til systemet

1. Synkroniser regler, veiledning og nødvendige filer til `design/vendor/wbs/`.
2. Importer CSS ved roten på nett og velg tema med `data-wbs-theme`. Android bruker ressurser og Kotlin. iOS bruker Swift med Dynamic Type.
3. Kontroller filene mot manifestet uten nett under bygging. Håndredigerte eller manglende filer og ekstra lokale tokener stopper bygget. En andre kontroll stopper bygget når en fil får en rå farge, som en hex-kode, i stedet for en fargerolle; gamle filer kan bare få færre. Datafarger og merkevaregrafikk, som én farge per filtype eller en logogradient, kan stå som unntak med en skriftlig begrunnelse.
4. Flytt skjermene trinnvis. Start med verdier som allerede er like. Kontroller synlige endringer med før- og etterbilder.

## Endringer og utrulling

Når regler eller tokener endres, oppdateres veiledningen og denne siden. Hver app synkroniserer revisjonen og kontrollerer den før publisering. Lumiere Player er pilot på nett, TV og Android. Deretter følger øvrige nettapper, native apper, nettsteder og verktøy.
