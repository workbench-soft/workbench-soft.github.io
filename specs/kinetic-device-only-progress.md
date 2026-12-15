# Kinetic: progress on the device, no profiles

## 2026-12-12 — hide guest profiles, publication and community

The owner wants a simple game: open Kinetic on a device and see your progress,
with no profile and no registration. Progress already lives on the device, so
the profile UI only adds steps.

- **Hidden** the Campaign dialog no longer shows "Guest profile and device
  transfer", the community mission browser, custom mission publication or
  community moderation. Publication and moderation already depend on a profile
  ID, so hiding the panel hides them too.
- **Kept** local progress, local custom drafts, the mission player, opening
  existing share links and saved workshops work as before. Making new share
  links needs publication, so it is hidden too.
- **Hidden link** `?profiles=1` on the Kinetic page shows the hidden screens
  for the rest of the browser session. The browser acceptance scripts for
  profiles, custom publication and community open the page with it.
- **Server** the Worker keeps its profile routes, so a person who made a
  profile earlier can still delete it on the guest profile deletion page.
- **Community** stays disabled. The activation script and its `TODO.md` line
  are removed.

Not done: removing the profile and community code itself. It stays behind the
hidden link until the owner asks for it back or for its removal.

## 2026-12-12 — remove profile, publication and community code

The owner asked to delete the unused code and every stored profile.

- **Client** the guest profile, publication, revision library, share link,
  community browser and moderation screens, their clients, copies and the
  `?profiles=1` switch are gone. The shared mission page
  `/games/kinetic-shared/` is gone, so old share links show the 404 page.
- **Notice page** `/games/kinetic-profile/` stays as a static page in 9
  languages that says profiles were removed and their data deleted, since the
  privacy policy and store listings link to it.
- **Worker** the `MachineProfile` Durable Object, its routes, the community,
  custom owner and custom share routes, room profile links, owner recovery and
  profile credit delivery are gone. Wrangler migration `v4` deletes the
  `MachineProfile` class with all its stored data. A room alarm left from
  profile delivery now only deletes that record.
- **Kept** device progress, room credits that feed device progress, private
  rooms and their creation rate limit `ROOM_CREATE_LIMIT`. The limit still keys
  its pseudonyms with `PROFILE_CREATION_ADMISSION_SECRET`, so that Worker
  secret stays.
- **Deploy** the Games workflow runs a plain `wrangler deploy`. The guarded
  profile deploy, its policies and the profile, custom and community
  acceptance workflows are deleted.
- **Native** the Keystore and Keychain plugin
  `@aparajita/capacitor-secure-storage` is removed.

## 2026-12-16 - current acceptance scope (W12, W10, PRG-S03/S06/S07/S10)

This owner decision supersedes the earlier account and publication requirements
in the [master roadmap](kinetic-studio.md). Historical implementation and
acceptance records stay as evidence for their original revisions, not as
features to restore.

- **W12 / P04 / C04 / S02:** local private drafts, validated local author and
  player files, versioned import/export, optional author-shared help, local
  attempts and recovery remain in scope. Validate nontrivial reference
  solutions, budgets, objectives, file bounds, keyboard/touch access and
  persistence without sending the private reference to a server. Public
  publishing, immutable hosted revisions, new public share links, discovery
  and community moderation are withdrawn.
- **W10 / P05 / PRG-S06:** keep versioned personal progress, best results,
  unlocks, attempts, project resume, explicit portable backups and validated
  import/merge on the device. Device-local results survive reload and
  recovery; imported results must not become trusted room credits. Profile
  sign-in, automatic account sync and credential transfer are withdrawn.
- **PRG-S03:** preserve authorized private-room membership, invitations,
  revocation, stable participant identity and socket/participant limits.
  Removed profile-based ownership recovery and native profile credentials
  are not remaining requirements. Retain the documented room credential
  boundary; do not substitute device IDs for authorization.
- **PRG-S07:** commit shared victory, eligibility and personal room credit
  atomically. A disconnected eligible contributor can retrieve the credit
  with the same room membership. Reconnect and retry are idempotent; viewers,
  idle or forged actors cannot earn credit. Merge authorized room credits
  into device progress, keeping unrelated personal progress intact. Profile
  delivery outbox and cross-device profile synchronization are withdrawn.
- **PRG-S10 / W15:** accept surviving local recovery, private collaboration,
  credit, privacy, checkpoint, fault and 2/4/12-peer load criteria on the
  applicable release. Keep manual device and accessibility gates. Historical
  profile-transfer and profile-outage acceptance does not prove these
  current criteria; do not recreate the deleted service to run old tests.

Scope reconciliation only: no parent issue is closed and no new runtime or
production acceptance is claimed. Continue using the existing package IDs,
[task register](kinetic-studio/11-task-register.md) and
[release evidence](kinetic-studio/08-status.md).

### W12 / S02 - bounded local mission decoding

The shared JSON reader now rejects input whose UTF-16 length already exceeds
256 KiB before allocating a UTF-8 buffer. Inputs within that preliminary
bound still receive the exact UTF-8 byte check; author drafts, player
challenges and saved attempts keep their existing error codes and formats.
The regression tests cover the exact byte boundary for ASCII, multibyte
and supplementary characters, the early rejection path and malformed JSON.
Full Games CI and deployed acceptance remain separate gates.
