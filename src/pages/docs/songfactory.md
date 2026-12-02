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
