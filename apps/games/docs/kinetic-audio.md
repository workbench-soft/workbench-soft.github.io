# Kinetic sound

Open **Inspector → Sound** to enable sound and adjust the mixer.
Master controls the full output. Effects controls collisions, device loops,
edit clicks, signals and victory. Music controls the soundtrack. New browsers start muted with music at 0%.
**Preview sound** plays a quiet rising cue while editing or paused, using
the current Master and Effects levels. It is unavailable when either
channel is at 0%, sound is off or playback cannot start.

Open the note button in the main menu or workshop header to reveal the vertical
music slider and a separate mute toggle underneath. Click the note again, click
outside or press Escape to close the panel. Opening it does not change music.
The mute toggle remembers the last audible music level. Turning on music from the
quick control also enables the sound mixer if it was off. Pause and reset keep
the workshop soundtrack playing. Each authored campaign rotates its own share
of the 48 recordings, with both takes of a composition assigned together.
The five campaign playlists contain 10, 10, 10, 10 and 8 recordings when all
24 pairs are available. The menu, free workshop and generated missions retain
their existing playlists. Switching campaigns fades the old voices and loads
the next list; moving within a campaign does not restart music. The recordings
come from the Cloudflare CDN, and the browser starts music after interaction.
When a recording is unavailable during a workshop run, the original quiet phrase
can play locally.

## Saved settings

The browser stores mute and each level on this device. Other players keep
their own settings. Turning sound off preserves the levels for later.
The original mute and master-volume preferences remain readable.
Denied or full browser storage does not prevent using the mixer. Separate
feedback says whether settings are saved or apply only for this session.
A failed read or write remains unsaved until that same setting is written
successfully; changing an unrelated channel does not clear the warning.

A remembered ON setting still waits for a pointer or keyboard gesture
before creating an audio context. The engine module loads on that gesture,
after the context is synchronously created and resumed. Offline preparation
also caches the module so a later offline gesture can load it.

The mixer announces starting, ready, interrupted and failed playback.
Use **Retry sound** after an interruption or startup failure; tabbing through
the workshop does not repeatedly retry a failure. A stalled start times out
after eight seconds. Muting or leaving during startup cancels it, including
late completions. An unavailable Web Audio API has its own explanation.
The simulation, goal labels and signal status work with sound off.

## What produces sound

- **Contacts:** fresh collision impulses produce wood, metal, rubber, glass
  or soft impacts. Resting contacts stay quiet. The loudest 3 distinct events
  reach each frame; small events may be omitted.
- **Devices:** motors, fans, hamsters, conveyors and transmission wheels have
  distinct loops. Rotation follows actual motion; signal-controlled devices
  stop sounding when their power goes LOW. At most 4 devices sound together.
- **Feedback:** committed room or local edits click, signal changes pulse, and a new
  victory plays a short rising phrase. Reconnecting to an existing result
  does not replay the victory.
- **Music:** songs fade in and out. The outgoing song overlaps its replacement
  when the next recording is ready. The menu and workshop use different playlists.

The sound palette groups catalogue parts by audible material. For a contact
between different materials, the dynamic participant supplies the timbre.
Stable part IDs break ties. This is a stylized palette, not acoustic physics.
2D and 3D runs share one threshold and palette. A hit on a wall of the mission
sounds like the part, and a pair sounds again only after it has come apart.

Local projects use the same mixer and device sounds, including offline runs
after the workshop has been prepared for offline use. Restoring a checkpoint
waits for a gesture and fresh simulation events. A recovered victory remains
quiet. Local audio does not open a room connection.

## Pause and leave

Pause, reset, victory and timeout fade the device loops and the local fallback phrase.
Mute and hiding the document fade the soundtrack before it pauses. Changing views fades the outgoing page and brings in the destination playlist once the browser allows playback. Disconnecting still silences workshop effects.
Returning can restore an already unlocked context; if the browser blocks
resume, the mixer offers Retry. Fresh frames supply scene sounds. Old
impacts, interrupted voices and stale device observations are discarded.
Leaving the page closes its context and disconnects its nodes. Back/forward
cache restoration keeps the session recoverable without replaying old events.

Use Tab to reach each slider and arrow keys to adjust by 5%.
Each slider exposes its name and current percentage, including a muted label
at 0%. Home and End select 0% and 100%. Touch controls have 44-pixel targets,
and keyboard focus stays visible after a retry, text enlargement or panel resize.
Escape closes the compact inspector and returns focus to its toggle. Status
messages use polite live regions. Forced colors retain control outlines;
the mixer adds no decorative motion, and compact panels respect reduced motion.

## Resource limits and compatibility

The engine permits 8 short effects, 4 device voices and 2 music voices.
With every channel at 100%, the configured peak sum is bounded by
`0.16 × (8 × 0.22 + 4 × 0.08 + 2 × 0.06) = 0.352`.
Cooldowns prevent event floods. Faded sources disconnect when they end,
with cleanup even if a context becomes suspended. Idle music has no timer.
Unchanged levels, device observations and voice tuning do not rewrite native
audio parameters. Repeated quiet frames do not reschedule suspension.
Muted local effects skip material/device selectors but drain old impacts.
The mixer renders only when its visible state or preferences change.

Live frames add an optional `audio` field. Its bytes count against the existing
60 KiB/s sender budget. Busy frames discard the weakest impacts, then the
lowest-priority loops, before affecting motion cadence. Older clients ignore
the observations; the current client accepts
older frames through their aggregate collision level. Physics, solver identity,
goals, command validation and saved records are unchanged.

## Automated verification

Unit tests cover actual material contacts, resting-contact suppression,
powered devices, channel persistence, denied storage, polyphony and lifecycle
races. `scripts/kinetic-audio-acceptance.ts` runs Chromium, Firefox or WebKit
against shared rooms and local projects, including offline checkpoint reload
and resume. It exercises desktop and touch-sized viewports, loading and
failure states, native keyboard controls, focused WCAG 2.2 AA Axe rules,
320-pixel reflow, enlarged text, short layouts, forced colors and reduced
motion. Firefox uses a touch viewport without unsupported mobile emulation.

Native `OfflineAudioContext` renders the production synthesis graph for all
five materials, five devices and four cues. Every engine checks finite audible
samples, distinct palette signatures, channel scaling, mute, voice caps and
silence when stopping before the first audio block. Chromium and WebKit also
check timed fades and the full 14-voice mix. Firefox currently lacks offline
suspend/resume, so its report explicitly marks those timed cases unsupported
and checks a 13-voice initial mix without an alternate clock. See
[Mozilla issue 1265406](https://bugzilla.mozilla.org/show_bug.cgi?id=1265406).
Hardware suspend/resume is adapted for offline rendering and tested separately
against real contexts in the browser lifecycle suite.

Linux CI supplies a verified silent PulseAudio sink for the native browser
engine. This does not bypass gesture requirements or replace Web Audio.
It cannot establish speaker quality or physical output latency.

Local browser checks use HTTPS so the production Secure membership cookie
works consistently. The generated certificate is accepted only in fresh
loopback fixtures. Chromium requires `KINETIC_AUDIO_TLS_CERT` to point to that
exact generated certificate; its public-key pin covers page and service-worker
requests while context TLS verification stays enabled. A wrong pin fails the
native browser check. Production rejects this fixture option and requires an
exact source SHA with normal TLS verification.
Every online test context installs a narrow analytics interceptor before any
page is created. Requests beginning at known analytics endpoints receive an empty local response; actual
application responses remain unchanged. A test-only content security policy
also blocks external scripts and limits connections to the workshop paths and
the real campaign-hint endpoint. Reports distinguish CSP blocks from safely
intercepted parser or preload requests, since CSP installation can lose that race.

The quality workflow first runs `scripts/kinetic-audio-privacy-browser.ts` with
the generated `KINETIC_AUDIO_TLS_CERT` and `KINETIC_AUDIO_TLS_KEY`. Its counted
local telemetry endpoint must receive requests in the CSP-only negative control
and zero requests with the guard, including preload, parser, iframe,
popup, reload and fresh-context cases. It also runs the actual generated Kinetic
service worker and checks offline cached recovery. That worker fetches only its
page and asset manifest; this check does not claim protection for arbitrary
third-party worker code. Playwright routes only the initial URL of a redirect
chain, so this guard also does not isolate arbitrary application redirects to
telemetry. The current site beacon starts directly at its guarded endpoint.
WebKit can also bypass routing for subresources of a controlled document. The
fixture therefore checks the actual analytics-free worker page separately from
the analytics page. It hashes the built Kinetic HTML and worker, inspects their
asset allowlist, and fails if known telemetry or beacon calls enter that scope.

Firefox offline acceptance also closes a dedicated HTTPS transport, including
existing connections and service-worker requests. Only after the transport is
closed and native offline mode is set does Firefox remove its owned analytics
route, because persistent routing bypasses its cache. Before reconnecting, the
guard is restored; failed transitions keep the transport closed. The proxy accepts only the
tested origin and forwards encrypted bytes without changing certificates or
responses. Reports require no live/pending connections or newly opened upstream
connections during recovery. This covers a
[Playwright offline-emulation limitation](https://github.com/microsoft/playwright/blob/v1.65.1/tests/library/browsercontext-service-worker-policy.spec.ts)
without substituting a service worker or an offline page.

A paired scheduling workload reads baseline commit `6e3cf7c` and the candidate
runtime. It requires zero parameter writes or node allocations across 1,500
unchanged frames, zero extra suspension timers across 150 quiet frames and
p95 batch means below 1 ms per frame and changed level. Baseline scheduling
made 54,000 parameter writes and 150 extra quiet-state timers. Timing measures
synchronous JavaScript and native API scheduling, not speaker latency;
browser clock resolution can round small batch means to zero.

The PR workflow runs all three browsers. Production acceptance selects a
successful Games deployment, requires the actual deployment step to have
succeeded, checks out that exact commit and verifies the live release marker
before and after testing. JSON reports preserve source fingerprints,
measurements and limits alongside screenshots for 14 days. The existing full
Kinetic browser regression retains room/local audio lifecycle coverage.

Use the [quality workflow](../../../.github/workflows/kinetic-audio-quality.yml)
for the reproducible native-sink and local HTTPS setup. With that Worker
running, set `KINETIC_AUDIO_TLS_CERT` to the same generated certificate path
passed to Wrangler, then execute from `apps/games`:

```sh
KINETIC_TEST_ORIGIN=https://127.0.0.1:8787 \
KINETIC_AUDIO_BROWSER=chromium \
KINETIC_AUDIO_REPORT=/tmp/kinetic-audio/report.json \
KINETIC_SCREENSHOT_DIR=/tmp/kinetic-audio/screenshots \
mise x -- node scripts/kinetic-audio-acceptance.ts
```

Repeat with `firefox` and `webkit` after installing the selected Playwright
browser and its system dependencies. Baseline measurement requires git
history containing `6e3cf7c`; CI uses a full checkout.

## Physical acceptance

Browser viewport checks do not replace listening on physical hardware.
Speaker/headphone balance, Safari/iOS interruptions, Android app switching
and NVDA/VoiceOver/TalkBack acceptance remain part of W08/W13/W15 device
review. Desktop browser engines and automated accessibility rules do not
establish those hardware results or full WCAG conformance.
V01/V02 model, LOD and visual work remain open.

Spec: [V03](../../../specs/kinetic-studio/04-experience.md).
