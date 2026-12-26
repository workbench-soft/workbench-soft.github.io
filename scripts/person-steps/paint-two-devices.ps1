# Draws in one Paint room on this PC and on an Android phone, and compares the pixels. Safe to run again.
# It takes about 10 minutes, and the phone is busy for the last 5. The room lives on this PC only.
$ErrorActionPreference = 'Stop'
$site = Split-Path (Split-Path $PSScriptRoot)
$folder = Join-Path $env:LOCALAPPDATA 'paint-two-devices'
$result = Join-Path $folder 'result.txt'
$phone = $env:PAINT_TWO_DEVICE_STAND_IN -ne '1'
New-Item -ItemType Directory -Force $folder | Out-Null

function Read-Phone {
  $lines = @(adb devices | Where-Object { $_ -match '\t' })
  if ($lines.Count -eq 0) { return 'Connect the phone with a USB cable' }
  if ($lines.Count -gt 1) { return 'Leave only one phone connected and close each emulator' }
  if ($lines[0] -match 'unauthorized') { return 'Press Allow on the phone' }
  if ($lines[0] -notmatch '\sdevice$') { return 'Pull the cable out and connect it again' }
  if ((adb shell dumpsys trust | Out-String) -match '\(current\)[^\r\n]*deviceLocked=1') { return 'Unlock the phone' }
}

Push-Location $site
$awake = $null
try {
  $env:PAINT_BROWSER_TOOLS = & (Join-Path $PSScriptRoot 'paint-tools.ps1') | Select-Object -Last 1
  Write-Host 'done: browser tools'

  $env:PUBLIC_PAINT_STAGING_EDITOR_ORIGIN = 'https://localhost:8443'
  $env:PUBLIC_PAINT_STAGING_SERVICE_ORIGIN = 'https://localhost:9443'
  $env:PUBLIC_PAINT_ENABLE_V3 = 'true'
  $env:PUBLIC_PAINT_CREATE_V3_ROOMS = 'true'
  $env:PUBLIC_PAINT_ENABLE_V3_GENERATIONS = 'true'
  $env:PUBLIC_PAINT_RELEASE = git rev-parse HEAD
  mise x -- pnpm install --frozen-lockfile
  if ($LASTEXITCODE -ne 0) { throw 'The packages did not install.' }
  # The room service has packages of its own.
  mise x -- pnpm --dir apps/paint install --frozen-lockfile
  if ($LASTEXITCODE -ne 0) { throw 'The packages of the room service did not install.' }
  mise x -- pnpm exec astro build --config astro.paint.config.mjs --outDir dist/paint-stage
  if ($LASTEXITCODE -ne 0) { throw 'The test editor did not build.' }
  Write-Host 'done: test editor'

  if ($phone) {
    while ($step = Read-Phone) { Read-Host "$step, then press Enter here" | Out-Null }
    # The screen stays on while the cable is in, unless a policy of the phone forbids it. The old setting comes back at the end.
    $awake = "$(adb shell settings get global stay_on_while_plugged_in)".Trim()
    adb shell settings put global stay_on_while_plugged_in 7
    Write-Host 'done: phone. Leave it alone for 5 minutes, and let no other program use it. The strokes draw by themselves.'
  }

  $env:PAINT_BROWSER_DIST = '1'
  $env:PAINT_BROWSER_ROOT = 'dist/paint-stage'
  # A PC that is short of memory can take minutes to start Chrome, so a run without any result starts again.
  foreach ($try in 1..3) {
    cmd /c "mise x -- node scripts/paint-two-device-check.mjs 2>&1" | Tee-Object $result
    if ($LASTEXITCODE -eq 0 -or (Select-String -Quiet '^passed' $result)) { break }
    Write-Host "No step passed in try $try of 3. Close some programs, so Chrome starts in time."
  }
  if ($LASTEXITCODE -ne 0) { throw "The check failed. Run it once more. If it fails again, tell the agent: read $result" }
  Write-Host "done: check with 2 devices. Tell the agent: read $result"
} finally {
  if ($awake -match '^\d+$') { adb shell settings put global stay_on_while_plugged_in $awake }
  elseif ($null -ne $awake) { adb shell settings delete global stay_on_while_plugged_in | Out-Null }
  Pop-Location
}
