# Paint V3 physical-device staging

Use two physical devices with separate browser profiles on the same approved
private network. Use synthetic artwork and an isolated checkout at the
candidate SHA. The public editor and Worker stay outside this run.

## Run the check with a PC and an Android phone

One command starts an empty room service and the test editor on the PC. The
phone reaches both over the USB cable, so no traffic leaves the 2 devices.

`scripts/person-steps/paint-two-devices.ps1` does the steps below on Windows. It
keeps the screen of the phone on meanwhile, unless a policy of the phone forbids that. To run them one by one, unlock the
phone, let no other program use it for 5 minutes and run in PowerShell:

```powershell
$env:PUBLIC_PAINT_STAGING_EDITOR_ORIGIN = 'https://localhost:8443'
$env:PUBLIC_PAINT_STAGING_SERVICE_ORIGIN = 'https://localhost:9443'
$env:PUBLIC_PAINT_ENABLE_V3 = 'true'
$env:PUBLIC_PAINT_CREATE_V3_ROOMS = 'true'
$env:PUBLIC_PAINT_ENABLE_V3_GENERATIONS = 'true'
$env:PUBLIC_PAINT_RELEASE = git rev-parse HEAD
mise x -- pnpm exec astro build --config astro.paint.config.mjs --outDir dist/paint-stage
$env:PAINT_BROWSER_DIST = '1'
$env:PAINT_BROWSER_ROOT = 'dist/paint-stage'
$env:PAINT_BROWSER_TOOLS = '<folder with playwright and axe-core>'
mise x -- node scripts/paint-two-device-check.mjs
```

- **Compared** the pixels on both devices after each step, with a digest.
- **Outage** the proxy on the PC cuts the connection of the phone only. Both
  people draw meanwhile, and the phone takes back a stroke. No one taps Reconnect.
- **Lost stroke** the proxy drops 1 request of the phone. The PC draws on, the
  tab on the phone is killed, and both strokes are in the picture afterwards.
  The reopened tab waits up to 5 seconds for the room of the killed one.
- **Versions** the PC saves a checkpoint, and the phone restores it.
- **Service** it restarts, and a viewer sees the same picture without editing.
- **Certificate** the test tab ignores the test certificate of the PC. The
  settings of the phone stay as they are.
- **Without a phone** `PAINT_TWO_DEVICE_STAND_IN=1` uses a second browser of the
  PC in its place. It checks the script, and doesn't count as a second device.

### Result on a Pixel (2026-12-26)

All 5 steps passed on a Pixel 11 Pro XL with Android 17 and Chrome 159, together
with Chrome on the PC. The editor and the service came from `b11082c8`.

- **Not covered** a real loss of the phone's own network, since the USB cable
  carries the traffic, and the live service. Version 3 rooms stay off there.
- **First try** steps 1 and 2 passed. Then another program opened its app on the
  phone during a stroke, so the check stopped.

The sections below describe the same check by hand on any 2 devices.

## Prepare the isolated pair

Use an approved HTTPS proxy and a name and certificate both devices already
trust. Configure two distinct origins. This example uses
`https://paint-stage.example.test:8443` for the editor and
`https://paint-stage.example.test:9443` for the Worker. Substitute the
approved origins everywhere below. Hostnames alone do not identify an origin.

| HTTPS listener | Loopback upstream | Routing                                                    |
| -------------- | ----------------- | ---------------------------------------------------------- |
| Editor         | `127.0.0.1:47825` | Serve the compiled Paint pages and assets                  |
| Worker         | `127.0.0.1:8791`  | Forward `/health` and `/v1/`, including WebSocket upgrades |

Keep the upstreams private, rewrite the upstream Host to its loopback
authority and preserve the browser's Origin, authorization and WebSocket
headers. Disable request capture and access logs for the room API. Use the
Worker's exact CORS allowlist and private bindings.

In PowerShell at the checkout root:

```powershell
$env:PUBLIC_PAINT_STAGING_EDITOR_ORIGIN = 'https://paint-stage.example.test:8443'
$env:PUBLIC_PAINT_STAGING_SERVICE_ORIGIN = 'https://paint-stage.example.test:9443'
$env:PUBLIC_PAINT_ENABLE_V3 = 'true'
$env:PUBLIC_PAINT_CREATE_V3_ROOMS = 'true'
$env:PUBLIC_PAINT_ENABLE_V3_GENERATIONS = 'true'
$env:PUBLIC_PAINT_RELEASE = git rev-parse HEAD
mise x -- pnpm install --frozen-lockfile
mise x -- pnpm paint:build
mise x -- pnpm exec astro preview --config astro.paint.config.mjs --host 127.0.0.1 --port 47825
```

In a second PowerShell session at `apps/paint` of the same checkout:

```powershell
$stageEditor = 'https://paint-stage.example.test:8443'
$stageRelease = git rev-parse HEAD
$stageWorkerFlags = @(
    '--local', '--ip', '127.0.0.1', '--port', '8791',
    '--persist-to', '.wrangler/state/paint-w09',
    '--var', "PAINT_ALLOWED_ORIGINS:$stageEditor",
    '--var', 'PAINT_LOCAL_ORIGINS:disabled',
    '--var', 'PAINT_ENABLE_V3:true',
    '--var', 'PAINT_ENABLE_V3_GENERATIONS:true',
    '--var', "PAINT_RELEASE:$stageRelease"
)
mise x -- pnpm install --frozen-lockfile
mise x -- pnpm exec wrangler dev @stageWorkerFlags
```

Use a new persistence directory for this run. Restart the test Worker with
the same directory when verifying durable recovery. Local Wrangler uses
separate SQLite and R2 data. Keep the production repository bindings and
deployment variables out of this setup. To check compatibility-only room
creation separately, build with the V3 creation flag unset.

The [Worker regression](../apps/paint/test/service-v3-staging-origin.test.mjs)
uses this isolated allowlist and checks authenticated V3 state and socket
access. Production, loopback, the Worker port and a missing Origin header
all fail admission.

## Verify on both devices

1. Open the staging editor in both browsers. Check the document's
   `paint-release` marker and the staging Worker's `/health` release against
   the candidate SHA. Confirm both connections use trusted TLS.
2. Share a synthetic project on device A and open the staging-only editor
   invitation on device B. Draw and apply or undo a correction from both
   authors. Wait for both devices to show server-confirmed saves and verify
   that only the original author can undo each command.
3. Interrupt one writer's connection before a completed change is confirmed.
   Reopen the saved project, retry it and verify the peer's final artwork.
   Repeat with the other device drawing elsewhere on the layer first. Verify
   that both strokes stay. Repeat with a peer stroke on the same pixels. Verify
   the rejected draft stays exportable and current artwork keeps the peer edit.
4. Checkpoint, resize through Upscale and restore the retained version.
   Compare dimensions, native project layer identities, correction recipes
   and decoded RGBA pixels with the matching confirmed version.
5. Close both devices' Paint tabs and restart the Worker. Open a separate
   viewer invitation in a fresh profile. Verify the exact restored artwork
   and that viewer mutation remains disabled.

Record the candidate and service SHAs, hardware/OS/browsers, the revision
and confirmed save state per case, comparison results and any failures.
Keep room credentials and full invitation URLs out of the evidence. Use
the [final acceptance gate](paint-final-acceptance.md) for the subsequent
production decision and two-device live verification.
