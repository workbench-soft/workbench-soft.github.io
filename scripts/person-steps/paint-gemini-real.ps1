# Sends 2 paid picture requests from Paint to Gemini, with a made-up blue picture.
# The first request is canceled on purpose, the second one is applied and measured.
$ErrorActionPreference = 'Stop'
$site = Split-Path (Split-Path $PSScriptRoot)
$workspace = $env:WBS_ROOT
$folder = Join-Path $env:LOCALAPPDATA 'paint-gemini-check'
$status = 'http://127.0.0.1:47825/paint/ai/status'
function Read-Status { try { Invoke-RestMethod $status -TimeoutSec 5 } catch { $null } }

Push-Location $site
$server = $null
try {
  $env:PAINT_BROWSER_TOOLS = & (Join-Path $PSScriptRoot 'paint-tools.ps1') -Browser | Select-Object -Last 1
  Write-Host 'done: browser tools'

  if (-not (Read-Status)) {
    $env:PAINT_LOCAL_OPEN = '0'
    $server = Start-Process cmd -ArgumentList "/c `"$workspace\_run\paint.cmd`"" -WindowStyle Minimized -PassThru
    $until = (Get-Date).AddMinutes(10)
    while (-not (Read-Status) -and (Get-Date) -lt $until) { Start-Sleep 2 }
  }
  $answer = Read-Status
  if (-not $answer) { throw 'The Paint server did not start.' }
  if (-not $answer.available) { throw 'Paint has no key for Gemini. Close its window and open Paint from !Paint.lnk, then run this again.' }
  Write-Host 'done: Paint server with the Gemini runner'

  if ((Read-Host 'This sends 2 paid requests to Gemini. Type yes to go on') -ne 'yes') { Write-Host 'left: the 2 requests'; return }
  $env:PAINT_REAL_GEMINI = '1'
  $env:PAINT_GEMINI_EVIDENCE = $folder
  mise x -- node scripts/paint-browser-gemini-real.mjs
  if ($LASTEXITCODE -ne 0) { throw "The check failed. Tell the agent: read $folder\evidence.json" }
  Write-Host "done: Gemini check. Tell the agent: read $folder\evidence.json"
} finally {
  Remove-Item Env:PAINT_REAL_GEMINI -ErrorAction SilentlyContinue
  if ($server) { taskkill /PID $server.Id /T /F | Out-Null }
  Pop-Location
}
