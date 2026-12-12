# Switches the Kinetic community catalog on, per "Reviewed community activation" in
# apps/games/docs/kinetic-custom-missions.md. Safe to run again: each step checks its state first.
# It opens the switch PR for review; community goes live only once you merge that PR.
$ErrorActionPreference = 'Stop'
$repo = 'workbench-soft/workbench-soft.github.io'
$key = 'KINETIC_COMMUNITY_MODERATOR_PROFILE_ID'
$branch = 'kinetic-community-activation'
$games = 'https://games.workbench-soft.com/games/kinetic/'
$env:GH_PAGER = 'cat'
$state = [ordered]@{ 'Moderator secret' = 'left'; 'Guarded deploy' = 'left'; 'Moderator ready' = 'left'; 'Switch PR' = 'left' }

function Show-State { $state.GetEnumerator() | ForEach-Object { Write-Host ('{0,-17} {1}' -f $_.Key, $_.Value) } }

$config = (gh api "repos/$repo/contents/apps/games/kinetic-profile-production.json" --jq .content |
    ForEach-Object { [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($_)) }) | ConvertFrom-Json
$openPr = gh pr list -R $repo --head $branch --state open --json url --jq '.[0].url'
if ($config.COMMUNITY_API_ENABLED -eq '1' -or $openPr) {
  @($state.Keys) | ForEach-Object { $state[$_] = 'done' }
  if ($openPr) { Write-Host "The switch PR is open: $openPr"; Start-Process $openPr }
  Show-State; return
}

# 1. The moderator: a dedicated guest profile, signed in on one device you keep.
# PowerShell 5.1 strips quotes inside native arguments, so the filter runs here, not in --jq.
$secretAt = { ((gh secret list -R $repo --json name,updatedAt | ConvertFrom-Json) | Where-Object { $_.name -eq $key }).updatedAt }
$profileId = $null
if (& $secretAt) {
  $state['Moderator secret'] = 'done'
} else {
  Set-Clipboard -Value "(await (await fetch('/games/profile/kinetic/read',{method:'POST',credentials:'same-origin',cache:'no-store'})).json()).profileId"
  Start-Process $games
  Write-Host 'On the moderator device, Kinetic opened in Chrome. Press F12, open the Console tab,'
  Write-Host 'paste the line the script copied (Ctrl+V), press Enter and copy the 32-character ID it prints.'
  Write-Host 'If it prints null, this browser has no guest profile: press Campaign, then "Explore all levels and settings",'
  Write-Host 'open "Guest profile and device transfer", press "Create guest profile", then run the line again.'
  $profileId = (Read-Host 'Paste the moderator profile ID').Trim().Trim("'", '"')
  if ($profileId -notmatch '^[a-f0-9]{32}$') { throw 'The ID must be 32 lowercase hex characters. Create the guest profile first if it printed null.' }
  $env:BWS_ACCESS_TOKEN = [Environment]::GetEnvironmentVariable('BWS_ACCESS_TOKEN', 'User')
  $project = ((mise x -- bws project list -o json | ConvertFrom-Json) | Where-Object { $_.name -eq 'workbench-soft' }).id
  $saved = (mise x -- bws secret list $project -o json | ConvertFrom-Json) | Where-Object { $_.key -eq $key }
  if ($saved) { mise x -- bws secret edit $saved.id --value $profileId | Out-Null }
  else { mise x -- bws secret create $key $profileId $project | Out-Null }
  gh secret set $key -R $repo --body $profileId
  $state['Moderator secret'] = 'done'
}

# 2. A guarded deploy with community still off binds the moderator.
$since = [datetime](& $secretAt)
$deployed = gh run list -R $repo --workflow games.yml --branch main --status success --limit 1 --json createdAt --jq '.[0].createdAt'
if (-not $deployed -or [datetime]$deployed -lt $since) {
  $before = gh run list -R $repo --workflow games.yml --branch main --limit 1 --json databaseId --jq '.[0].databaseId'
  gh workflow run games.yml -R $repo --ref main
  $run = $before
  while ($run -eq $before) { Start-Sleep 10; $run = gh run list -R $repo --workflow games.yml --branch main --limit 1 --json databaseId --jq '.[0].databaseId' }
  Write-Host "Waiting for Games run $run (about 15 minutes)."
  gh run watch $run -R $repo --interval 60 --exit-status | Out-Null
  if ($LASTEXITCODE -ne 0) { Show-State; throw "Games run $run failed: https://github.com/$repo/actions/runs/$run" }
}
$state['Guarded deploy'] = 'done'

# 3. The moderator device confirms readiness: 200 and {"ready":true}.
$expected = if ($profileId) { "'$profileId'" } else { "(await (await fetch('/games/profile/kinetic/read',{method:'POST',credentials:'same-origin',cache:'no-store'})).json()).profileId" }
Set-Clipboard -Value ("const r=await fetch('/games/profile/kinetic/community-moderator-ready',{method:'POST',credentials:'same-origin'," +
  "cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({expectedProfileId:$expected})});console.log(r.status,await r.json())")
Start-Process $games
Write-Host 'On the moderator device, in the Kinetic Console tab, paste the line the script copied and press Enter.'
$answer = Read-Host 'Did it print 200 {ready: true}? (y/n)'
if ($answer -ne 'y') { Show-State; throw 'Readiness failed. Check the device is signed in to the moderator profile, then run again.' }
$state['Moderator ready'] = 'done'

# 4. One reviewed PR sets the flag and the activation marker together.
$work = Join-Path $env:TEMP "kinetic-community-$(Get-Random)"
git -C "$env:WBS_ROOT\workbench-soft.github.io" fetch -q origin main
git -C "$env:WBS_ROOT\workbench-soft.github.io" worktree add -q -b $branch $work origin/main
try {
  $file = Join-Path $work 'apps\games\kinetic-profile-production.json'
  $text = [IO.File]::ReadAllText($file) -replace '"COMMUNITY_API_ENABLED": "0"', '"COMMUNITY_API_ENABLED": "1"' `
    -replace '"COMMUNITY_ACTIVATION_PENDING": "0"', '"COMMUNITY_ACTIVATION_PENDING": "1"'
  [IO.File]::WriteAllText($file, $text)
  git -C $work commit -q -am 'feat(kinetic): switch the community catalog on (W12)'
  git -C $work push -q -u origin $branch
  $body = "Sets COMMUNITY_API_ENABLED and COMMUNITY_ACTIVATION_PENDING to 1, per Reviewed community activation in " +
    "apps/games/docs/kinetic-custom-missions.md. The moderator secret is set and readiness returned 200. " +
    "After the deploy passes, a follow-up PR sets the marker back to 0."
  $openPr = gh pr create -R $repo --base main --head $branch --title 'feat(kinetic): switch the community catalog on (W12)' --body $body
} finally {
  git -C "$env:WBS_ROOT\workbench-soft.github.io" worktree remove --force $work
}
$state['Switch PR'] = 'done'
Write-Host "Review and merge the switch PR to go live: $openPr"
Start-Process $openPr
Show-State
