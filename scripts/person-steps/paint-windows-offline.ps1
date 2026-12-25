# Checks Paint on this PC with the network really off, in Chrome and Edge. Safe to run again.
# It takes about 25 minutes. The internet is off for about 15 of them and comes back by itself.
$ErrorActionPreference = 'Stop'
$site = Split-Path (Split-Path $PSScriptRoot)
$folder = Join-Path $env:LOCALAPPDATA 'paint-windows-check'
New-Item -ItemType Directory -Force $folder | Out-Null
foreach ($name in 'switch-off', 'switch-on', 'is-off', 'is-on') {
  $flag = Join-Path $folder $name
  if (Test-Path $flag) { Remove-Item $flag }
}
Push-Location $site
try {
  $env:PAINT_BROWSER_TOOLS = & (Join-Path $PSScriptRoot 'paint-tools.ps1') | Select-Object -Last 1
  $env:PAINT_WINDOWS_EVIDENCE = $folder
  $env:PAINT_BROWSER_DIST = '1'
  Write-Host 'done: browser tools'

  if ($env:PAINT_WINDOWS_KEEP_NETWORK -ne '1') {
    Write-Host 'Close the Paint server window if one is open. Downloads and calls will stop for about 15 minutes.'
    Read-Host 'Press Enter to start, then press Yes in the Windows prompt'
    $helper = Join-Path $PSScriptRoot 'paint-network-switch.ps1'
    Start-Process powershell -Verb RunAs -WindowStyle Hidden -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$helper`" -Folder `"$folder`""
  }
  mise x -- node scripts/paint-windows-acceptance.mjs
  $code = $LASTEXITCODE
} finally {
  New-Item -ItemType File -Force (Join-Path $folder 'switch-on') | Out-Null
  Pop-Location
}
if ($code -ne 0) { throw "The check failed. Tell the agent: read $folder\evidence.json" }
Write-Host "done: Windows check. Tell the agent: read $folder\evidence.json"
