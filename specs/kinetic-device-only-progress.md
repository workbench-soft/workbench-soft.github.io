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
