# Prepares the browser tools of the Paint checks once and returns their folder.
param([switch]$Browser)
$ErrorActionPreference = 'Stop'
$tools = Join-Path $env:LOCALAPPDATA 'paint-windows-check\tools'
New-Item -ItemType Directory -Force $tools | Out-Null
if (-not (Test-Path (Join-Path $tools 'node_modules\playwright'))) {
  mise x -- npm install --prefix $tools --no-audit --no-fund playwright@1.51.1 axe-core@4.10.3 | Out-Host
  if ($LASTEXITCODE -ne 0) { throw 'The browser tools did not install.' }
}
if ($Browser) {
  mise x -- node (Join-Path $tools 'node_modules\playwright\cli.js') install chromium | Out-Host
  if ($LASTEXITCODE -ne 0) { throw 'The test browser did not install.' }
}
$tools
