---
layout: ../../../layouts/Guide.astro
title: Songfactory – katalog og omslag
description: Lytt til lokale opptak, følg produksjonstrinn og administrer omslagsversjoner.
---

## Lytt til opptak

Velg opptak i Song Catalog. Katalogen foretrekker konfigurert lokalt lydarkiv og oppdaterer indeksen hvis filen mangler. Eksisterende nedlaster kan hente lyd i standardmapper; eldre versjoner bruker katalogens reserve. Tjenesten og nedlasteren må være konfigurert.

## Produksjon

Ready, In work, Upscaled og Released filtrerer låter. Released betyr offentlig utgitt, ikke bare sendt til vurdering. Egne merker viser tempo, omslag, video og tekstforklaring.

## Omslag og logoer

Åpne Art & Video for låt eller album, velg leverandør, modell, kilde, referansebilder og endringsbeskrivelse. Sammenlign utkast og mellomversjoner, oppskaler om ønskelig og bruk valgt versjon. Utgivelsen bruker godkjent omslag. Velg logoband uavhengig av utgivelsesartist, last opp logo, forhåndsvis og bekreft erstatning. Generert tekst er omtrentlig, ikke automatisk skrifttypegjenkjenning.

## KI-tekstleverandører

Velg Claude Code (standard), innlogget OpenAI Codex CLI eller OpenRouter i Catalog Settings for støttede strukturerte jobber. OpenRouter trenger serverlegitimasjon og støtter modellvalg; Codex krever lokal innlogging. Nettleseren husker valget; jobber bytter ikke leverandør i det skjulte. Bilder har egne innstillinger.

## Kontoer

Settings → Google accounts åpner innlogging i felles nettleser. Oppdater listen, velg tilkoblet konto og Gemini eller Flow. Disconnect fjerner lokal kobling. Hvis kontoen er utilgjengelig, stopper eksplisitt generering i stedet for å bytte identitet. Krever kompatibel autentisert tjeneste; kontoer kobles ikke automatisk.

## Låtskriving og tekstgjennomgang

**Ny sang** starter med en idé eller kort historie. Du kan angi språk, rim, rytme, struktur, notater og en valgfri referansesang. Språk, deler og mening i referansen veileder skrivingen, men teksten kopieres ikke. Utkastet inneholder tittel, tekst, gjennomgang og foreslått lyd. Write again lager et nytt utkast.

**Stilbiblioteket** lar deg velge lyden fra en annen katalogsang, en lagret navngitt stil eller en ny stil laget fra teksten. Lagrede stiler viser bruk og tilknyttede sanger. Sangen lagres som et utkast; Suno-kreditter brukes først når du uttrykkelig velger Make new takes.

**Tekstgjennomgang** grupperer funn etter kategori og alvorlighetsgrad. Feil og advarsler har egne etiketter og markeringer. Filtrene beholder utkastet og tastaturfokuset; Go to line velger de nøyaktige ordene. Forklaringer kan byttes mellom russisk og engelsk. Eldre rapporter uten tospråklige data merkes tydelig som eldre.

**Check all** kontrollerer manglende eller utdaterte rapporter på nytt, nyeste sanger først. Etter stopp eller omstart fortsetter jobben og hopper over ferdige sanger. Hver kjøring lagrer antall oppdagede, kvalifiserte, hoppede over, gjennomgåtte, mislykkede og utdaterte sanger. En utlogget konto stopper bare sin egen worker; andre kan fortsette.


## Katalogmønstre og unngålisten

Patterns teller uten KI gjentatte ord, åpningslinjer, titler og fraser, samt sanger som er mer enn 60 % like. Lagrede tospråklige gjennomganger legger til rimpar brukt i minst tre sanger på ett språk, motiver, stemninger og de ti sangene med lavest samlet poengsum. Count again oppdaterer rapporten. Nye utkast og tekstforbedringer får en liste med opptil 40 overbrukte ord, rim og fraser som bør unngås. Eldre sanger må gjennomgås på nytt for å bidra til statistikken.
