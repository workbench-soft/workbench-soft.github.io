function Save-FirstKineticAndroidKey {
    param(
        [string]$Repository,
        [string]$ProjectId,
        [string]$KeystoreName,
        [string]$PasswordName,
        [array]$VaultKeys
    )

    $names = @($KeystoreName, $PasswordName)
    if ($vaultKeys.key -contains $keystoreName) { throw 'Restore the matching password for the keystore already in Bitwarden.' }
    $remoteKeys = @(gh secret list --repo $Repository --json name --jq '.[].name')
    if ($LASTEXITCODE -ne 0) { throw 'GitHub could not list repository secrets.' }
    $tags = @(gh api --paginate "repos/$Repository/git/matching-refs/tags/kinetic-v" --jq '.[].ref')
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
        if ((Read-Host 'Type CREATE to provision the first Kinetic upload key') -cne 'CREATE') { return $false }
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
                -storepass:env KINETIC_KEYTOOL_STORE_PASSWORD | Out-Null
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
            bws secret create -o none -- $passwordName $env:KINETIC_KEYTOOL_STORE_PASSWORD $ProjectId
            if ($LASTEXITCODE -ne 0) { throw 'Bitwarden could not store the Kinetic password.' }
        }
        if ($vaultKeys.key -notcontains $keystoreName) {
            $encoded = [Convert]::ToBase64String([IO.File]::ReadAllBytes($keystore))
            bws secret create -o none -- $keystoreName $encoded $ProjectId
            if ($LASTEXITCODE -ne 0) { throw 'Bitwarden could not store the Kinetic keystore. Rerun this script to retry.' }
        }
    } finally {
        Remove-Item Env:KINETIC_KEYTOOL_STORE_PASSWORD -ErrorAction SilentlyContinue
    }
    return $true
}
