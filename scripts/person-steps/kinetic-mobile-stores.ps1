$ErrorActionPreference = 'Stop'

$appleUrl = 'https://appstoreconnect.apple.com/apps'
$playUrl = 'https://play.google.com/console/u/1/developers/8745611078493263817/create-new-app'

Write-Host 'Open App Store Connect in your signed-in Workbench profile:'
Write-Host $appleUrl
Write-Host 'In Apps, use the plus button and choose New App. If Kinetic is already listed, open it.'
Write-Host 'Choose iOS and primary language English (U.S.). Use the confirmed App Store name.'
Write-Host 'Select bundle ID com.workbenchsoft.kinetic, enter SKU kinetic-ios, and choose Create.'
Write-Host 'The new record should show iOS App Version 1.0.'
Write-Host ''
Write-Host 'In the Workbench Play Console, open the prepared Create app form:'
Write-Host $playUrl
Write-Host 'Use Kinetic: Physics Puzzles, package com.workbenchsoft.kinetic, English (United States), Game and Free.'
Write-Host 'Review the two Declarations. If you can certify them, select them and choose Create app.'
Write-Host 'If Kinetic already exists, open its Dashboard instead.'
Write-Host ''

$repo = 'workbench-soft/workbench-soft.github.io'
$keystoreName = 'KINETIC_ANDROID_KEYSTORE_BASE64'
$passwordName = 'KINETIC_ANDROID_KEYSTORE_PASSWORD'
$names = @($keystoreName, $passwordName)

foreach ($command in @('gh', 'bws', 'keytool')) {
    if (-not (Get-Command $command -ErrorAction SilentlyContinue)) {
        throw "$command is required. Open a Workbench shell with mise tools on PATH."
    }
}

$syncScript = Join-Path $env:USERPROFILE '.agents\skills\rotate-secrets\rotate-secrets.ps1'
if (-not (Test-Path -LiteralPath $syncScript)) { throw 'The Workbench rotate-secrets script is required.' }
if (-not $env:WBS_ROOT) { throw 'Set WBS_ROOT before syncing the secrets to GitHub.' }

if (-not $env:BWS_ACCESS_TOKEN) {
    $env:BWS_ACCESS_TOKEN = [Environment]::GetEnvironmentVariable('BWS_ACCESS_TOKEN', 'User')
}
if (-not $env:BWS_ACCESS_TOKEN) { throw 'Set the Workbench BWS_ACCESS_TOKEN before running this step.' }

$projects = bws project list -o json
if ($LASTEXITCODE -ne 0) { throw 'Bitwarden could not list projects.' }
$projectList = ConvertFrom-Json ($projects -join "`n")
$project = $projectList | Where-Object { $_.name -eq 'workbench-soft' } | Select-Object -First 1
if (-not $project) { throw 'The workbench-soft Bitwarden project is unavailable.' }

$entries = bws secret list $project.id -o json
if ($LASTEXITCODE -ne 0) { throw 'Bitwarden could not list the Workbench secrets.' }
$entryList = ConvertFrom-Json ($entries -join "`n")
$vaultKeys = @($entryList | Where-Object { $names -contains $_.key })

if ($vaultKeys.Count -lt $names.Count) {
    . (Join-Path $PSScriptRoot 'kinetic-upload-key.ps1')
    $saved = Save-FirstKineticAndroidKey -Repository $repo -ProjectId $project.id `
        -KeystoreName $keystoreName -PasswordName $passwordName -VaultKeys $vaultKeys
    if (-not $saved) { return }
}

Push-Location $env:WBS_ROOT
try {
    $pick = @($names | ForEach-Object { 'workbench-soft.github.io:' + $_ })
    & $syncScript -FromVault -Pick $pick
} finally {
    Pop-Location
}
$remoteKeys = @(gh secret list --repo $repo --json name --jq '.[].name')
if ($LASTEXITCODE -ne 0 -or @($names | Where-Object { $remoteKeys -notcontains $_ }).Count -gt 0) {
    throw 'GitHub could not verify both Kinetic Android signing secrets.'
}
Write-Host 'The Kinetic Android signing pair is ready in GitHub Actions.'
