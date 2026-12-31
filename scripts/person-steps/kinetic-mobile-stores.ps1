$ErrorActionPreference = 'Stop'

$appleUrl = 'https://appstoreconnect.apple.com/apps'
$playUrl = 'https://play.google.com/console/u/1/developers/8745611078493263817/create-new-app'

Write-Host 'Open App Store Connect in your signed-in Workbench profile:'
Write-Host $appleUrl
Write-Host 'In Apps, use the plus button and choose New App. If Kinetic is already listed, open it.'
Write-Host 'Choose iOS, name Kinetic: Physics Puzzles, and primary language English (U.S.).'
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
    if ($vaultKeys.key -contains $keystoreName) { throw 'Restore the matching password for the keystore already in Bitwarden.' }
    $remoteKeys = @(gh secret list --repo $repo --json name --jq '.[].name')
    if ($LASTEXITCODE -ne 0) { throw 'GitHub could not list repository secrets.' }
    $tags = @(gh api --paginate "repos/$repo/git/matching-refs/tags/kinetic-v" --jq '.[].ref')
    if ($LASTEXITCODE -ne 0) { throw 'GitHub could not check previous Kinetic tags.' }
    if (@($remoteKeys | Where-Object { $names -contains $_ }).Count -gt 0 -or $tags.Count -gt 0) {
        throw 'Kinetic has signing history in GitHub. Restore its original key in Bitwarden.'
    }

    $keyDirectory = Join-Path $env:LOCALAPPDATA 'Workbench Soft\Kinetic\android-signing'
    $keystore = Join-Path $keyDirectory 'upload-key.p12'
    $savedPassword = Join-Path $keyDirectory 'upload-password.dpapi'
    if ($vaultKeys.Count -gt 0 -and -not (Test-Path -LiteralPath $savedPassword)) {
        throw 'The vault has part of a signing pair. Restore the matching original value.'
    }

    if (-not (Test-Path -LiteralPath $savedPassword)) {
        if (Test-Path -LiteralPath $keystore) { throw 'An existing local Kinetic key needs its original password.' }
        Write-Host 'Use a new key only if Kinetic has never shipped a signed Android build.'
        if ((Read-Host 'Type CREATE to provision the first Kinetic upload key') -cne 'CREATE') { return }
        New-Item -ItemType Directory -Path $keyDirectory -Force | Out-Null
        $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
        try {
            $bytes = New-Object byte[] 32
            $rng.GetBytes($bytes)
            $password = ([BitConverter]::ToString($bytes)).Replace('-', '').ToLowerInvariant()
            ConvertFrom-SecureString (ConvertTo-SecureString $password -AsPlainText -Force) |
                Set-Content -LiteralPath $savedPassword -Encoding ascii
        } finally {
            $rng.Dispose()
        }
    }

    $protectedPassword = (Get-Content -LiteralPath $savedPassword -Raw).Trim() | ConvertTo-SecureString
    $env:KINETIC_KEYTOOL_STORE_PASSWORD = (New-Object Management.Automation.PSCredential('upload', $protectedPassword)).GetNetworkCredential().Password
    try {
        if (-not (Test-Path -LiteralPath $keystore)) {
            if ($vaultKeys.Count -gt 0) { throw 'The local key is missing. Restore the original signing pair.' }
            keytool -genkeypair -keystore $keystore -storetype PKCS12 -alias upload -keyalg RSA -keysize 2048 `
                -validity 10000 -dname 'CN=Workbench Soft, O=Workbench Soft, C=AU' `
                -storepass:env KINETIC_KEYTOOL_STORE_PASSWORD
            if ($LASTEXITCODE -ne 0) { throw 'keytool could not create the Kinetic upload key.' }
        }
        keytool -list -keystore $keystore -alias upload -storepass:env KINETIC_KEYTOOL_STORE_PASSWORD | Out-Null
        if ($LASTEXITCODE -ne 0) { throw 'The Kinetic key and password do not match.' }

        $vaultPassword = $vaultKeys | Where-Object { $_.key -eq $passwordName }
        if ($vaultPassword) {
            $vaultEntry = bws secret get $vaultPassword.id -o json
            if ($LASTEXITCODE -ne 0) { throw 'Bitwarden could not validate the first half of the pair.' }
            if ((ConvertFrom-Json ($vaultEntry -join "`n")).value -cne $env:KINETIC_KEYTOOL_STORE_PASSWORD) {
                throw 'The vault password belongs to a different key. Restore its matching keystore.'
            }
        } else {
            bws secret create -o none -- $passwordName $env:KINETIC_KEYTOOL_STORE_PASSWORD $project.id
            if ($LASTEXITCODE -ne 0) { throw 'Bitwarden could not store the Kinetic password.' }
        }
        if ($vaultKeys.key -notcontains $keystoreName) {
            $encoded = [Convert]::ToBase64String([IO.File]::ReadAllBytes($keystore))
            bws secret create -o none -- $keystoreName $encoded $project.id
            if ($LASTEXITCODE -ne 0) { throw 'Bitwarden could not store the Kinetic keystore. Rerun this script to retry.' }
        }
    } finally {
        Remove-Item Env:KINETIC_KEYTOOL_STORE_PASSWORD -ErrorAction SilentlyContinue
    }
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
