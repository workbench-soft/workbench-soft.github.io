$ErrorActionPreference = 'Stop'
$env:GH_PAGER = 'cat'
$repo = 'workbench-soft/workbench-soft.github.io'
$playUrl = 'https://play.google.com/console/u/1/developers/8745611078493263817/create-new-app'
$appleUrl = 'https://appstoreconnect.apple.com/apps'
$keys = @('KINETIC_ANDROID_KEYSTORE_BASE64', 'KINETIC_ANDROID_KEYSTORE_PASSWORD')

Start-Process $appleUrl
Write-Host 'In App Store Connect, sign in to the Workbench Soft team and open Apps.'
Write-Host 'In Chrome, use the open Create New App tab in Google Play.'
Write-Host $playUrl
Write-Host 'The game is Kinetic: Physics Puzzles. The package is com.workbenchsoft.kinetic.'
Write-Host 'The default language is English (United States). The game is free.'
Write-Host 'Review the two Declarations. If you can certify them, select them and choose Create app.'
Write-Host 'If Kinetic already exists, open that listing and skip Create app.'

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    Write-Host 'Android signing still needs the dedicated Kinetic upload key in Bitwarden and GitHub Actions.'
    return
}

$storedKeys = @(gh secret list --repo $repo --json name --jq '.[].name')
if ($LASTEXITCODE -ne 0) { throw 'GitHub CLI could not read repository secret names.' }
$missing = @($keys | Where-Object { $storedKeys -notcontains $_ })
if ($missing.Count -eq 0) {
    Write-Host 'Both Kinetic Android signing secrets are present in GitHub Actions.'
    return
}

$syncScript = Join-Path $env:USERPROFILE '.agents\skills\rotate-secrets\rotate-secrets.ps1'
if ((Test-Path -LiteralPath $syncScript) -and (Get-Command bws -ErrorAction SilentlyContinue)) {
    Push-Location $env:WBS_ROOT
    try {
        $pick = @($missing | ForEach-Object { 'workbench-soft.github.io:' + $_ })
        & $syncScript -FromVault -Pick $pick
    } finally {
        Pop-Location
    }
    $storedKeys = @(gh secret list --repo $repo --json name --jq '.[].name')
    if ($LASTEXITCODE -ne 0) { throw 'GitHub CLI could not verify the synced secret names.' }
    $missing = @($keys | Where-Object { $storedKeys -notcontains $_ })
}

if ($missing.Count -gt 0) {
    Write-Host ('Add the dedicated Kinetic upload key to Bitwarden. Missing in GitHub Actions: ' + ($missing -join ', '))
    Write-Host 'Keep the existing key if Kinetic already has signed builds.'
} else {
    Write-Host 'Both Kinetic Android signing secrets are present in GitHub Actions.'
}
