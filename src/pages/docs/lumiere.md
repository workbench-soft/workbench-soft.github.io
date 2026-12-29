---
layout: ../../layouts/Guide.astro
title: Lumiere Player — browsing and playback
description: Browse series and seasons, resume audiobooks and recognize file types on your phone, computer or TV.
---

[App catalog](/apps/) · [Lumiere project](/#lumiere-player)

## Playback controls and More actions

On Android, Google TV, LG webOS, Windows and macOS, open … beside the playback controls. The popup contains only actions not already in the toolbar, including when the toolbar scrolls. Close it with X, Back/Escape or a click or tap outside. Where the panel can be customized, Choose player buttons moves controls between the toolbar and popup; fixed audiobook seek buttons are not repeated.

While the film controls are hidden, press the remote’s OK button or Enter to pause or resume. The on-screen Back button appears with the paused controls. Use it or the remote’s Back button to return to the list.

In Settings on each device, choose a minimum of 0, 1, 2, 5 or 10 minutes. With the default of 2 minutes, a clip exactly 2 minutes long starts from the beginning. A longer video can resume where you stopped. You can still seek in short clips.

## Series and Continue Watching

On Android, Google TV, LG webOS and desktop, Recent groups playback history by content type. With the All filter, the group with the newest item opens first. Open another group to close the previous one. Choose a content type in the filter to see its items in a flat list.

Open Series and select a show or season to browse its episodes; selecting a folder does not start playback. Continue Watching groups history by show and opens its last watched season, including after its last episode finishes. Choose an episode explicitly to start or resume it. Android and Google TV open the indexed season list, or the actual folder for recognized direct-play episodes. LG webOS and desktop open the season folder. Older Android document-provider history with no recorded parent may not be resolvable.

Standalone films and audiobooks retain their normal resume behavior. To remove an item from Continue, choose the X action and confirm; this resets its saved progress.

## Audiobook controls

Open Audiobooks. The current book appears as a larger resume card. Open a book to see its chapters. Embedded chapter markers are used when available; otherwise the audio files are chapters. Select a chapter from the list to start at its beginning. On Android and Google TV, late chapter markers update the list without restarting playback. On Android, Google TV, webOS and desktop, selecting the only current chapter row does not rewind the book.

The chapter timeline seeks only within the current chapter; the whole-book bar shows read-only progress. On webOS, unknown chapter lengths may be estimated. Labelled controls jump backward or forward by 5, 10 or 30 seconds, or move between chapters and books. Chapter and book changes request confirmation; time jumps are immediate.

## Scrub without interrupting the main picture

Drag the timeline or use the remote's seek controls. The main movie stays full-size at its original frame while you choose a new position; a separate preview shows the target frame where supported. LG webOS shows a timestamp instead because the TV's native decoder cannot reliably run a second preview. Release or finish the gesture to commit one seek and restore the previous play or pause state.

## LG webOS audio troubleshooting

If audio distorts while the video continues moving, try Audio → Resync audio. This requests a small seek without changing the selected track, playback rate or intended play state. The player also limits background work during full-screen playback and attempts bounded recovery from a confirmed decoder stall. These changes are not a guarantee of a hardware-specific audio fix.

## File types

Media rows display color-coded extension badges, for example MP3 or MKV, alongside existing artwork and watched indicators. This works on Android and the shared desktop/webOS interface.

## External files and background playback

On Android, Google TV, Windows and macOS, opening a media file from another app queues accessible same-type files in that folder and begins with the chosen file. If Android grants only one file, Lumiere plays that file. LG webOS does not support external Open with.

On Android, Lumiere scrolls to the song in its album or artist list. If the song is outside the library, Lumiere shows its folder under Devices. Files opened from Explorer or Finder always appear in their folder under Devices.

On Android, switching apps or locking the screen no longer automatically pauses video. Explicit pause and exit work normally. Android may still terminate the activity under memory pressure.

On Android, music and audiobooks pause during detected microphone capture. They resume only when recording and transient audio focus loss end, unless you paused or stopped playback. Recognition using the shared wake listener’s 16 kHz mono format relies on audio focus. No audio samples or recording-app identities are collected.

In the next release, locating the current song refreshes an outdated file list when necessary. On iPhone, the Music screen also shows an opened song outside the library and can jump to it without restarting playback.

## Audiobook chapter backdrop

When a book has cover artwork, the chapter list displays it as a faint background behind the rows. The image stays fixed while you move between chapters, does not receive focus and is hidden if it cannot be loaded. A book without artwork keeps the normal background. The same behavior is available on Android, Google TV, LG webOS and desktop.
