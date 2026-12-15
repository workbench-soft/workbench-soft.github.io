---
layout: ../../layouts/Guide.astro
title: Songfactory — catalog and artwork
description: Listen to local takes, track production stages and create versioned artwork for songs and albums.
---

## Listen to takes

Select a take in Song Catalog. The catalog prefers the configured local audio library and refreshes its index if a file is missing. It can use the existing downloader to retrieve missing audio into standard folders; older downloader versions use the catalog fallback. The downloader and service must be configured and accessible.

## Track production

Use Ready, In work, Upscaled and Released filters to narrow the song list. Released means live, rather than only submitted for moderation. Independent badges track completed tempo, artwork, video and lyric explanation stages.

## Artwork and logos

Open Art & Video on a song or album. Choose a generation provider, model and source, upload reference images, and enter an amendment prompt. Compare the raw draft and intermediate results, optionally upscale, then apply the version you prefer. Release uses the approved cover.

Choose a logo band separately from the release artist. Upload a reusable logo, preview it and confirm a replacement if required. A logo can be a lettering reference; generated lettering is approximate and is not automatic font identification.

## AI text providers

In Catalog Settings choose Claude Code (default), the signed-in OpenAI Codex CLI, or OpenRouter for supported structured AI jobs. OpenRouter needs configured server-side credentials and supports model overrides. Codex needs a working local sign-in. The browser remembers your choice and jobs do not silently fall back to another provider. Image generation has its own provider controls.

## Account selection

Settings → Google accounts opens the shared-browser sign-in flow. Refresh the list, select a linked account and choose Gemini or Flow. Disconnect removes the local link. Explicit generation stops when the selected account is unavailable or disconnected rather than silently switching identity. This requires the compatible authenticated generation service; no accounts are linked automatically.

## Songwriting and lyric review

**New song** starts from an idea or short story, with a language, rhyme, rhythm and structure, notes, and an optional existing song as a reference for its language, sections and meaning. The writer creates a draft without copying the reference lyrics. The draft includes a title, lyrics, a review and a suggested sound. Write again creates another draft.

**Style library** lets you choose the sound of another catalog song, a saved named style, or a new style drafted from the lyrics. Saved styles show their usage and songs. Creating a song saves it as a draft; it does not spend Suno credits until you explicitly choose Make new takes.

**Lyric review** groups findings by category and severity. Errors and warnings have distinct labels and marks; the card can filter by either, keeps the editing draft and keyboard focus, and Go to line selects the exact words. Russian and English explanations can be switched. Older reports without bilingual data remain identified as older rather than being presented as translated.

**Check all** rechecks missing or outdated reports, newest songs first. It resumes after a stop or restart, skips completed songs, and records discovered, eligible, skipped, reviewed, failed and stale counts. A signed-out account stops only its worker; unfinished songs remain available to other workers.


## Catalogue patterns and the writer's avoid list

Patterns counts repeated words, opening lines, titles and phrases, and songs more than 60% alike without AI. Saved bilingual checks add rhyme pairs shared by at least three songs in one language, motifs, moods and the ten songs with the lowest combined review scores. Count again refreshes the report. New drafts and lyric fixes receive an avoid list of up to 40 overused words, rhymes and phrases for that language. Older songs must be checked again before contributing rhyme, motif, mood or score data.
