# Kinetic soundtrack

## One-pager

- **Music** Rotating playlists follow the menu, free workshop and five campaigns.
- **Controls** A quick music control offers mute and volume in both views.
- **Transitions** Tracks overlap during rotation. The score fades across page visits and when muted.
- **Network** The Cloudflare CDN serves the recordings. The workshop keeps its local score available offline.

## What it does for the player

The main menu and free workshop keep their existing playlists. Each of the five authored campaigns rotates its own non-overlapping selection of the 48 published recordings. The two takes of a song belong to the same playlist and are separated in playback. The music volume persists alongside the existing master and effects preferences. The workshop uses the same quick controls during editing, simulation and pause.

## How it works

SongFactory prepares the supplied stereo masters with its restoration, cleanup and streaming mastering stages. The instrumental recordings skip vocal separation. The CDN serves versioned AAC files and a playlist manifest. Kinetic loads music on demand after a user gesture. Music uses gain ramps for entry, mute, return, campaign changes and track changes. The accepted room or local mission level selects the campaign; the soundtrack continues across missions within that campaign. On reload the browser may require a new gesture. The existing generated workshop phrase remains available if the recordings cannot play.

## Limits

A closed tab or suspended audio device can stop audio before the page completes a fade. Network delays can defer a transition to the incoming track. The initial distribution is deterministic by composition filename, not a verified listening-based classification.

## Changes

### 2026-12-14 Add rotating soundtrack

- Prepare and publish the 48 supplied takes.
- Add the soundtrack and quick controls to the main menu and workshop.
- Update the sound guide and verify playback, transitions and volume persistence.

### 2026-12-14 Prepare a quieter ambient batch

- [Suno prompt pack](suno-prompts.md) defines 10 candidate background compositions.
- The prompts use dark industrial ambient, smooth sub-bass and sparse or absent percussion.
- The current CDN playlists remain unchanged until final masters are selected and published.

### 2026-12-15 Campaign soundtracks

- **Why:** The five authored campaigns need distinct music without commissioning new recordings.
- **Allocation:** Combine the existing menu and workshop manifest entries, validate and deduplicate filenames, group both takes by composition, then sort composition keys and distribute groups round-robin in the order Gravity & Motion, Mechanical Workshop, Logic & Electronics, Master Inventor, Into the Depth. With 24 pairs this yields 10, 10, 10, 10 and 8 recordings respectively. The takes of one composition stay together and are spaced apart in playback. The menu and free workshop retain their current playlists; generated missions without an authored series use the workshop playlist.
- **Playback:** The authoritative accepted mission level selects its campaign playlist in both room and local editors. A different campaign fades and cancels old voices and requests; changes within the same campaign do not restart music. Keep the device's sound preferences, network fallback and user-gesture rules.
- **Verification:** Cover 48 unique recordings, all five playlists, duplicate or malformed manifest entries, pair grouping, stable ordering and switch cancellation. The production HTTP smoke checks the public CDN manifest for at least the original 48 unique recordings, complete pairs and disjoint playlists, and probes a representative recording in each campaign with the Games origin. It opens no rooms. Physical playback still requires browser audio verification.
- **Docs:** Update the existing audio guide, architecture, sound flow and Kinetic soundtrack feature descriptions.
