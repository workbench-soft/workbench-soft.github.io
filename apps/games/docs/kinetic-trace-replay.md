# Kinetic live inspection and replay

## Status

W07/U04 implementation is under final browser and deployment acceptance. Shared,
Worker and local correctness tests, types, strict lint, formatting, the 100-line
architecture gate and a production build pass. This is not release evidence until
the final source is deployed and its browser artifacts are reviewed.

Production Chromium verified spatial capture, export and reopening at desktop
and mobile sizes. [U04 release evidence](../../../specs/kinetic-studio/04-experience.md#u04--spatial-replay-worker).

## Inspect a running or paused machine

Select a part, open **Live inspection** in Inspector, then enable **Inspect
selected part**. Inspection starts off. Readings include speed, direction,
horizontal/vertical velocity, angular velocity, digital signal, actual manual
switch position, timer time remaining and recent contact episodes. Direction is
clockwise from the right in the canvas coordinate system; zero speed is shown as
Stationary. Contacts show part names, tick ranges and whether they are active.

The optional overlay uses green velocity arrows and gold active-contact lines.
Every value has a text alternative. The signal chain shows up to six upstream
parts and the existing signal explanation for each; it uses observed signal
frames, not motion-based guesses. Velocity arrows are capped visually, while
the numeric values retain their actual magnitude.

Only the selected part is subscribed. Changing selection cancels its previous
subscription. Hidden pages, closed sockets and the replay modal stop inspection.
Readings do not repeatedly announce themselves to screen readers. No polling,
edit history, blueprint mutation or progress credit is involved. Viewers may
inspect and capture their own private read-only response.

## Capture, play and save a replay

Pause a run or advance with Step, then choose **Capture current run**. The replay
opens in a separate modal. **Open replay library** also works before a run, so
saved and imported recordings remain accessible. Capturing waits for committed
simulation storage; a changing run, disconnect or timeout explains how to retry.

Use Play/Pause preview, playback speed, Start and the previous/next sample
buttons. The native timeline supports arrow keys, Home and End. Its position is
independent of the editor and every peer. The canvas supports drag to pan,
arrow-key pan, +/− zoom and F to fit. A part selector exposes position, velocity,
angle and signal as text. Escape closes the modal and restores workshop focus.

Give the replay a name, save it on this device or export a `.kinetic-replay.json`
file. Import uses the native file chooser. The library lists newest saves first
and offers Preview, Export and confirmed Remove. Failed storage does not block
preview/export. A full library refuses another save and asks the user to export
and remove an older recording; it never silently evicts saved runs.

## Determinism and limits

| Contract      | Default or bound                                            |
| ------------- | ----------------------------------------------------------- |
| Physics       | Existing pinned engine, 60 fixed ticks per simulated second |
| Run length    | At most 7,200 ticks / 120 simulated seconds                 |
| Inspection    | At most 4 private updates/s, 1,536 UTF-8 bytes per packet   |
| Contacts      | At most 8 recent counterpart episodes, explicit truncation  |
| Replay file   | Version 1, at most 256 KiB                                  |
| Saved library | At most 5 recordings and 1 MiB of UTF-8 replay data         |
| Preview index | At most 16 MiB; 15 visual samples/s plus exact final tick   |
| Playback      | 0.25×, 0.5×, 1×, 2×; default 1×                             |
| Preparation   | Separate worker, cooperative 8 ms yields, bounded progress  |

The file contains a versioned blueprint, mission identity where applicable,
checkpoint v2, run identity, fixed-tick input journal, physics version and seed 0.
Seed 0 describes this deterministic runtime with no runtime RNG. The complete
blueprint fixes the procedural starting state; this is not a claim to preserve
an earlier generator's original seed.

Import validates versions, limits, blueprint/rule hash, mission identity, input
targets, finite physics and the recorded outcome. A recorded win must occur at
the same final tick. Replay cannot award another completion. Motion interpolates
preview samples; digital HIGH and the actual switch position hold the preceding
sample independently, so a new switch position cannot reveal a future signal.

## Isolation and resource use

The replay interface and worker execute on demand. The worker loads Rapier
when rebuilding a spatial recording and draws the resulting motion in the
replay canvas. Planar recordings use Planck. Existing offline preparation
prefetches versioned assets in the background so saved replays can reopen offline.
The worker builds typed arrays once, transfers their buffers and terminates.
Closing, replacing or cancelling a preview terminates pending preparation and
ignores late responses. The editor canvas and local audio are quiet while the
modal is open. Playback uses animation frames only while playing, pauses on a
hidden page and updates textual readouts at most four times per second. Seeking
reuses preview parts and a binary index without advancing the authoritative run.

Inspection samples are captured at committed publication points. A queued sample
never rereads later uncommitted physics. The socket attachment retains its
selection and rate deadline across Worker reconstruction; it contains no timer
or packet. Resubscription cannot reset the 250 ms rate limit. Subscribed rooms
reserve 6,144 bytes/s from the existing frame allowance. Ordinary rooms keep the
existing frame budget and emit no diagnostic packets.

## Reproduce the local profile

Run `node --experimental-transform-types scripts/kinetic-replay-profile.ts`
from `apps/games`. The [measurement record](../../../specs/kinetic-studio/evidence/w07-trace-replay-local-profile.json)
contains warm Node CPU results and source digests. The 240-part, 125-kind fixture
uses 10,809,602 bytes for the full 7,200-tick index. Three maximum-length builds
had a 678 ms median and 719 ms maximum. These are CPU measurements, not browser
paint, network, mobile-device or GPU latency claims. Hosted browser and exact
deployed-source acceptance remain required.
