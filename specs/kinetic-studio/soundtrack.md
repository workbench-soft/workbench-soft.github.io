# Kinetic soundtrack

## One-pager

- **Music** Two rotating playlists follow the main menu and workshop.
- **Controls** A quick music control offers mute and volume in both views.
- **Transitions** Tracks overlap during rotation. The score fades across page visits and when muted.
- **Network** The Cloudflare CDN serves the recordings. The workshop keeps its local score available offline.

## What it does for the player

The main menu and workshop have distinct playlists. The two takes of a song belong to the same playlist and are separated in playback. The music volume persists alongside the existing master and effects preferences. The workshop uses the same quick controls during editing, simulation and pause.

## How it works

SongFactory prepares the supplied stereo masters with its restoration, cleanup and streaming mastering stages. The instrumental recordings skip vocal separation. The CDN serves versioned AAC files and a playlist manifest. Kinetic loads music on demand after a user gesture. Music uses gain ramps for entry, mute, return and track changes. On reload the browser may require a new gesture. The existing generated workshop phrase remains available if the recordings cannot play.

## Limits

A closed tab or suspended audio device can stop audio before the page completes a fade. Network delays can defer a transition to the incoming track.

## Changes

### 2026-12-14 Add rotating soundtrack

- Prepare and publish the 48 supplied takes.
- Add the soundtrack and quick controls to the main menu and workshop.
- Update the sound guide and verify playback, transitions and volume persistence.

### 2026-12-14 Prepare a quieter ambient batch

- [Suno prompt pack](suno-prompts.md) defines 10 candidate background compositions.
- The prompts use dark industrial ambient, smooth sub-bass and sparse or absent percussion.
- The current CDN playlists remain unchanged until final masters are selected and published.
