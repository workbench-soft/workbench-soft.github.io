---
layout: ../../../layouts/Guide.astro
title: Paint Studio – veiledning
description: Tegn, retusjer, rediger lag og forbedre bilder lokalt med KI.
---

[Åpne Workbench Paint](/paint/).

## Tegning og retusjering

Åpne et bilde eller et tomt lerret. Velg pensel, blyant, viskelær, linje, rektangel, ellipse eller pil, og juster egenskapene. Med klonestempelet holder du Alt (Option på Mac), klikker kilden og maler på målet. Kildesirkelen følger forskyvningen; myke kanter glatter overgangen. Shift begrenser strøk til åtte retninger, linjer til 45 grader og lager kvadrater eller sirkler. Ctrl (Command) tegner fra sentrum. **Tekst** (T) støtter flere linjer, skrifttype, størrelse, farge, opasitet, fet og kursiv.

## Retusjering

Gruppen Retusjering har Gni ut, Punktreparasjon, Reparasjonspensel, Klonestempel, Utjevning, Lysne og Mørkne. **Størrelse**, Styrke og **Myk kant** styrer hvert strøk. Med styrke 0 % blir bildet uendret.

- **Punktreparasjon** trykk på eller mal over en liten flekk, så fyller Paint den fra området rundt.
- **Reparasjonspensel og Klonestempel** trykk **Angi kilde** og trykk på kilden, eller klikk på den med Alt (Option på Mac). Mal så over stedet du vil rette. Justert beholder avstanden til kilden fra strøk til strøk med Reparasjonspenselen.
- **Gni ut, Utjevning, Lysne og Mørkne** dra for å blande farger, myke opp fin tekstur, gjøre lysere eller mørkere. Område begrenser Lysne og Mørkne til skygger, mellomtoner eller høylys.

Hvert strøk angres i ett steg. Verktøyene virker med mus, penn og finger, og knappene svarer på Tab, Enter og Mellomrom.

## Markering og transformasjon

Bruk rektangel, ellipse, tryllestav eller fargebasert smart forgrunns-/bakgrunnsmarkering. Erstatt, legg til eller trekk fra; med tryllestaven legger Shift til og Alt trekker fra. Løft valgte piksler til et eget lag, flytt dem eller dra hjørnehåndtakene for å endre størrelse. Shift beholder proporsjonene, Ctrl/Command skalerer fra sentrum. Smart markering er ikke semantisk objektgjenkjenning. Rastertekst er fortsatt piksler; opprett et tekstlag for å skrive. OCR og automatisk skrifttypegjenkjenning støttes ikke.

## Smart markering og hurtigtaster

Smart markering kan gjenkjenne et objekt eller velge piksler i forgrunnen. Etter et vellykket valg aktiverer Paint **Flytt** automatisk, slik at du kan dra resultatet med en gang. Et eksisterende ulåst objektlag velges og kan flyttes; et låst objekt forblir valgt og ber deg låse det opp først.

**?**-knappen nederst til høyre åpner en ikke-modal oversikt over hurtigtaster over redigeringsflaten. Den viser verktøytaster, redigeringskommandoer, lerretsnavigering, markeringsmodifikatorer og hint for gjeldende verktøy. Escape lukker oversikten og gir fokus tilbake til hjelpeknappen; et klikk utenfor lukker den også. Oversikten ligger utenfor egenskapspanelet og bruker ikke av arbeidsområdets høyde.

## Lag og visning

Velg aktivt lag, rekkefølge, synlighet, lås, opasitet og blandingsmodus. Angre og gjør om bruker redigeringshistorikken. Prosjektlagring bevarer lagene; bildeeksport flater ut det synlige resultatet. Flytt fra tomt område, med mellomromstasten eller midtre museknapp. Hjulet zoomer rundt pekeren eller flytter etter innstillingen. Tilpass, faktisk størrelse, klyp med to fingre og piltaster i håndverktøyet endrer bare visningen.

En lasteindikator vises når et bilde åpnes. Den lokale redigereren åpner bilder i original oppløsning opptil 50 megapiksler og 16 384 piksler per side når nettleseren har nok minne, inkludert JPEG-filer i full størrelse fra Nikon D850 (8256 × 5504). Nikon RAW (NEF) støttes ikke; delte rom beholder de tidligere størrelsesgrensene.

## Miniatyreffekt

Velg et synlig, ulåst rasterlag i et lokalt prosjekt. Åpne **Miniatyreffekt** i sidepanelet. Juster uskarpheten og det skarpe feltet i forhåndsvisningen. Fjern en aktiv markering før du åpner effekten.

## Flytendegjøring

Velg et synlig, ulåst rasterlag i et lokalt prosjekt og åpne **Flytendegjøring** i gruppen Retusjering eller i sidepanelet. Velg **Skyv**, **Trekk sammen**, **Blås opp** eller **Gjenopprett**, still inn størrelse, styrke og myk kant, og dra på forhåndsvisningen. **Vis original** sammenligner resultatet med laget. **Bruk** endrer laget i ett steg som kan angres, og **Avbryt** lar det være uendret.

Når forhåndsvisningen har fokus, flytter piltastene penselen, med Shift lenger. Mellomrom starter og avslutter et strøk, og Escape forkaster det. Pluss, minus og null zoomer og tilpasser bildet. Flytendegjøring virker ikke i delte rom ennå.

## Automatisk fargekorrigering

Åpne fargekorrigering og velg **Profesjonell automatisk fargekorrigering**. Auto viser de foreslåtte verdiene og kan beholde eksponeringen i bevisst lyse eller mørke motiver. Sammenlign før og etter og juster verdiene før du bruker dem.

## Eksport

**Eksporter** eller Ctrl/Command+S åpner PNG-, JPEG- eller WebP-eksport. Velg størrelse eller forhåndsinnstilling, proporsjoner, kvalitet og bakgrunn. JPEG bevarer ikke gjennomsiktighet. Lagre prosjektet separat for videre redigering.

## Lokal reparasjon og objektfjerning

Marker uønsket område på et redigerbart lag og velg **Fyll utvalget med KI**. **Lokal reparasjon (jevn, gratis)** rekonstruerer glatte bakgrunner; **Lokal reparasjon (tekstur, gratis)** søker nærliggende tekstur og bruker glatt reparasjon ved behov. Juster kantblanding. Begge behandler i nettleseren uten bildeopplasting, konto eller modellnedlasting. De forstår ikke tekstinstruksjoner og garanterer ikke semantisk rekonstruksjon. Angre gjenoppretter originalen.

## KI-oppskalering

Velg **KI-oppskalering**, Real-ESRGAN-modell for foto, animasjon eller video og tilgjengelig 2×/4× skala. Modellen lastes ned første gang og kjøres lokalt i en worker med WebGPU eller CPU. Store bilder krever tid og minne. **Vis originalen** sammenligner, **Lagre PNG** lagrer, **Åpne som nytt bilde** erstatter uttrykkelig dokumentet med et flatt bilde. Generering og lagring av forhåndsvisningen endrer ikke originallagene. KI kan dikte opp detaljer; kontroller resultatet.

## Lagring

**Lagre prosjekt** bevarer det redigerbare dokumentet og merker gjeldende revisjon som lagret. Bildeeksport lagrer ikke prosjektet. Ved åpning, erstatning, nytt dokument eller avslutning kan du få varsel om ulagrede endringer.

For å fortsette etter at du har lukket Paint eller lastet inn siden på nytt, åpner du **Nylige filer** på verktøylinjen og velger prosjektet. Hvis lokal gjenoppretting var aktivert, åpner Paint den siste gjenopprettingskopien som ble lagret i denne nettleserprofilen, med redigeringshistorikken som fulgte med. Last ned en prosjektfil med **Lagre prosjekt** for å beholde en egen kopi eller åpne prosjektet i en annen nettleser.

Lag først en før-og-etter-forhåndsvisning av det valgte området. Bruk reparasjonen, eller avbryt med Escape for å beholde originalen og historikken.

## Privat Gemini (kun lokal oppstart)

Velg område i lokal editor, beskriv erstatningen i AI fill og send. Tjenesten mottar beskåret bildekontekst og maske; resultatet blandes bare i markeringen og kan angres som ett trinn. Avbryt ved behov; gamle svar overskriver ikke endrede dokumenter. En autentisert lokal runner med kvote kreves, utilgjengelig for offentlige brukere. Ikke send konfidensielle bilder uten tillatelse.
