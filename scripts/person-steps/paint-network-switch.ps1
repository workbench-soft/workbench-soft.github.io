# Runs with admin rights. Turns the network off on a signal and always turns it back on.
param([Parameter(Mandatory)][string]$Folder)
$ErrorActionPreference = 'Stop'
$limit = (Get-Date).AddMinutes(45)
function Wait-Signal([string]$Name, [datetime]$Until) {
  while (-not (Test-Path (Join-Path $Folder $Name)) -and (Get-Date) -lt $Until) { Start-Sleep -Milliseconds 500 }
}
Wait-Signal 'switch-off' $limit
if (-not (Test-Path (Join-Path $Folder 'switch-off'))) { exit 1 }
# The names go to a file first, so a restart of the PC still shows what to turn on.
$names = @(Get-NetAdapter -Physical | Where-Object { $_.Status -eq 'Up' } | ForEach-Object { $_.Name })
$names | Set-Content -Encoding UTF8 (Join-Path $Folder 'adapters.txt')
try {
  foreach ($name in $names) { Disable-NetAdapter -Name $name -Confirm:$false }
  New-Item -ItemType File -Force (Join-Path $Folder 'is-off') | Out-Null
  Wait-Signal 'switch-on' (Get-Date).AddMinutes(30)
} finally {
  foreach ($name in $names) { Enable-NetAdapter -Name $name -Confirm:$false }
  New-Item -ItemType File -Force (Join-Path $Folder 'is-on') | Out-Null
}
